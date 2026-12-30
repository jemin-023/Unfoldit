package com.unfoldit.office

import java.io.ByteArrayOutputStream
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.nio.charset.CodingErrorAction
import java.util.zip.CRC32
import java.util.zip.Deflater
import java.util.zip.Inflater

/** Why a file cannot be read. The app has words for each of these. */
internal class Refused(val reason: String) : Exception(reason)

/**
 * An Office file is a zip. It is unpacked in memory only, so nothing readable ever lies on the disk, and with a limit on every size:
 * a small file can claim to hold gigabytes. A changed copy takes over every other part as it is, packed as it was.
 */
internal class Pack(private val bytes: ByteArray) {
  private class Part(val name: String, val nameBytes: ByteArray, val flags: Int, val method: Int, val time: Int, val crc: Long, val packed: Int, val size: Long, val from: Int)
  private val b: ByteBuffer = ByteBuffer.wrap(bytes).order(ByteOrder.LITTLE_ENDIAN)
  private val parts: List<Part>
  private fun short(at: Int) = b.getShort(at).toInt() and 0xffff
  private fun int(at: Int) = b.getInt(at).toLong() and 0xffffffffL

  init {
    if (bytes.size > MAX_FILE) throw Refused("too-large")
    // Files with a password, and files of the old kind, are not zips at all.
    if (bytes.size > 8 && int(0) == 0xE011CFD0L) throw Refused(if (holds("EncryptedPackage")) "password" else "old-format")
    parts = try { read() } catch (e: Refused) { throw e } catch (e: Exception) { throw Refused("damaged") }
  }
  private fun holds(word: String): Boolean {
    val w = word.toByteArray(Charsets.UTF_16LE)
    return (0..bytes.size - w.size).any { i -> bytes[i] == w[0] && w.indices.all { bytes[i + it] == w[it] } }
  }
  private fun read(): List<Part> {
    var end = bytes.size - 22
    while (end >= 0 && int(end) != 0x06054b50L) end--
    if (end < 0) throw Refused("wrong-kind")
    val count = short(end + 10)
    if (count > MAX_PARTS) throw Refused("too-large")
    var at = int(end + 16).toInt()
    val names = HashSet<String>()
    return (0 until count).map {
      if (int(at) != 0x02014b50L) throw Refused("damaged")
      val n = short(at + 28); val head = int(at + 42).toInt()
      val nameBytes = bytes.copyOfRange(at + 46, at + 46 + n); val name = String(nameBytes, Charsets.UTF_8)
      if (int(head) != 0x04034b50L) throw Refused("damaged")
      val p = Part(name, nameBytes, short(at + 8), short(at + 10), int(at + 12).toInt(), int(at + 16), int(at + 20).toInt(), int(at + 24), head + 30 + short(head + 26) + short(head + 28))
      if (p.flags and 1 != 0) throw Refused("password")
      if (p.packed < 0 || p.from + p.packed > bytes.size) throw Refused("damaged")
      // The same name twice could mean one text here and another one in Word.
      if (!names.add(name.lowercase())) throw Refused("damaged")
      at += 46 + n + short(at + 30) + short(at + 32)
      p
    }
  }
  /** Stops as soon as there is more than allowed, whatever size the file gives for itself. */
  private fun unpack(p: Part, limit: Long): ByteArray {
    if (p.method == 0) { if (p.packed > limit) throw Refused("too-large"); return bytes.copyOfRange(p.from, p.from + p.packed) }
    if (p.method != 8) throw Refused("damaged")
    val inflater = Inflater(true); val out = ByteArrayOutputStream(minOf(p.packed * 4L + 64, 1L shl 20).toInt()); val buffer = ByteArray(1 shl 16)
    try {
      inflater.setInput(bytes, p.from, p.packed)
      while (!inflater.finished()) {
        val n = try { inflater.inflate(buffer) } catch (e: Exception) { throw Refused("damaged") }
        if (n == 0 && (inflater.needsInput() || inflater.needsDictionary())) throw Refused("damaged")
        out.write(buffer, 0, n)
        if (out.size() > limit) throw Refused("too-large")
      }
    } finally { inflater.end() }
    val whole = out.toByteArray()
    if (CRC32().apply { update(whole) }.value != p.crc) throw Refused("damaged")
    return whole
  }

  /** Every name, and the content of the XML parts. Pictures, macros and everything else are never unpacked. */
  fun content(): Map<String, Any> {
    var left = MAX_XML
    val xml = LinkedHashMap<String, String>()
    for (p in parts) if (p.name.endsWith(".xml", true) || p.name.endsWith(".rels", true)) {
      val raw = unpack(p, left); left -= raw.size
      // Anything but clean UTF-8 could not be written back as it was.
      xml[p.name] = try { Charsets.UTF_8.newDecoder().onMalformedInput(CodingErrorAction.REPORT).onUnmappableCharacter(CodingErrorAction.REPORT).decode(ByteBuffer.wrap(raw)).toString() } catch (e: CharacterCodingException) { throw Refused("damaged") }
    }
    return mapOf("names" to parts.map { it.name }, "xml" to xml)
  }

  /** The same file with other content in the given parts. */
  fun with(xml: Map<String, String>): ByteArray {
    if (!parts.map { it.name }.containsAll(xml.keys)) throw Refused("damaged")
    val out = ByteArrayOutputStream(bytes.size + 4096); val list = ByteArrayOutputStream()
    fun ByteArrayOutputStream.put(size: Int, fill: ByteBuffer.() -> Unit) = write(ByteBuffer.allocate(size).order(ByteOrder.LITTLE_ENDIAN).apply(fill).array())
    for (p in parts) {
      val new = xml[p.name]?.toByteArray(); val at = out.size()
      val packed = when { new == null -> bytes.copyOfRange(p.from, p.from + p.packed); else -> deflate(new) }
      val method = if (new == null) p.method else 8; val size = new?.size?.toLong() ?: p.size; val crc = if (new == null) p.crc else CRC32().apply { update(new) }.value
      val flags = p.flags and 0x0008.inv() // the sizes stand in front, so there is no note behind
      fun ByteBuffer.about() { putShort(20); putShort(flags.toShort()); putShort(method.toShort()); putInt(p.time); putInt(crc.toInt()); putInt(packed.size); putInt(size.toInt()); putShort(p.nameBytes.size.toShort()) }
      out.put(30) { putInt(0x04034b50); about(); putShort(0) }; out.write(p.nameBytes); out.write(packed)
      list.put(46) { putInt(0x02014b50); putShort(20); about(); putShort(0); putShort(0); putShort(0); putShort(0); putInt(0); putInt(at) }; list.write(p.nameBytes)
    }
    val at = out.size(); list.writeTo(out)
    out.put(22) { putInt(0x06054b50); putInt(0); putShort(parts.size.toShort()); putShort(parts.size.toShort()); putInt(list.size()); putInt(at); putShort(0) }
    return out.toByteArray()
  }
  private fun deflate(raw: ByteArray): ByteArray {
    val d = Deflater(Deflater.DEFAULT_COMPRESSION, true); val out = ByteArrayOutputStream(raw.size / 4 + 64); val buffer = ByteArray(1 shl 16)
    try { d.setInput(raw); d.finish(); while (!d.finished()) out.write(buffer, 0, d.deflate(buffer)) } finally { d.end() }
    return out.toByteArray()
  }

  companion object { const val MAX_FILE = 10 * 1024 * 1024; const val MAX_XML = 24_000_000L; const val MAX_PARTS = 4000 }
}
