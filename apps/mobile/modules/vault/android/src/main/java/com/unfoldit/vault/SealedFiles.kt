package com.unfoldit.vault

import android.os.Build
import android.os.ParcelFileDescriptor
import android.system.Os
import android.system.OsConstants
import java.io.ByteArrayOutputStream
import java.io.DataInputStream
import java.io.DataOutputStream
import java.io.File
import java.io.InputStream
import java.security.MessageDigest
import java.util.UUID
import javax.crypto.Cipher
import javax.crypto.spec.GCMParameterSpec
import javax.crypto.spec.SecretKeySpec

/** Why a file was not taken. The words are the ones of `Refused` in capture.ts. */
internal class NotTaken(val why: String) : Exception(why)

/**
 * Files on disk, always encrypted. Each file has a key of its own, made from the folder's key, a random salt and the file's ID, so a file cannot stand in
 * for another. It is cut in parts of 64 KB, and each part is bound to its place and to whether it is the last, so a part cannot be moved or cut off.
 */
internal class SealedFiles(private val folder: File) {
  companion object {
    private val MAGIC = "UFI1".toByteArray()
    private const val PART = 64 * 1024
    const val MAX = 25 * 1024 * 1024
    private val ID = Regex("[A-Za-z0-9-]{8,64}")

    /** Reads at most `max` bytes. One more is refused. */
    fun readAll(input: InputStream, max: Int = MAX): ByteArray {
      val out = ByteArrayOutputStream(); val buf = ByteArray(1 shl 16)
      while (true) { val n = input.read(buf); if (n < 0) break; if (out.size() + n > max) throw NotTaken("too-large"); out.write(buf, 0, n) }
      return out.toByteArray()
    }
    fun sha256(b: ByteArray) = MessageDigest.getInstance("SHA-256").digest(b).hex()

    /** Puts bytes in memory that has no file name, closed against change, and gives a descriptor to hand to the reader. */
    fun memory(bytes: ByteArray): ParcelFileDescriptor {
      if (Build.VERSION.SDK_INT < 30) throw NotTaken("needs-android-11")
      val fd = Os.memfd_create("page", 2) // MFD_ALLOW_SEALING
      try {
        var off = 0; while (off < bytes.size) off += Os.write(fd, bytes, off, minOf(bytes.size - off, 1 shl 20))
        Os.lseek(fd, 0, OsConstants.SEEK_SET)
        Os.fcntlInt(fd, 1033, 0x0F) // F_ADD_SEALS: seal, shrink, grow, write
        return ParcelFileDescriptor.dup(fd)
      } finally { Os.close(fd) }
    }
  }

  private fun place(id: String): File { require(ID.matches(id)) { "bad file ID" }; return File(folder, id) }
  private fun cipher(mode: Int, key: ByteArray, salt: ByteArray, id: String, part: Int, last: Boolean): Cipher = Cipher.getInstance("AES/GCM/NoPadding").apply {
    val iv = ByteArray(12); for (i in 0..3) iv[8 + i] = (part ushr (24 - 8 * i)).toByte()
    init(mode, SecretKeySpec(Hkdf.derive(key, salt, "file|$id".toByteArray(), 32), "AES"), GCMParameterSpec(128, iv))
    updateAAD("$id|$part|$last".toByteArray())
  }

  fun write(key: ByteArray, id: String, bytes: ByteArray) {
    folder.mkdirs()
    val to = place(id); if (to.exists()) throw IllegalStateException("file ID in use")
    val tmp = File(folder, "$id.part")
    if (folder.usableSpace < bytes.size + 20L * 1024 * 1024) throw NotTaken("low-space")
    try {
      val salt = random(16)
      tmp.outputStream().use { raw ->
        val out = DataOutputStream(raw.buffered()); out.write(MAGIC); out.write(salt)
        var off = 0; var n = 0
        do {
          val size = minOf(PART, bytes.size - off); val last = off + size == bytes.size
          val body = cipher(Cipher.ENCRYPT_MODE, key, salt, id, n, last).doFinal(bytes, off, size)
          out.writeBoolean(last); out.writeInt(body.size); out.write(body); off += size; n++
        } while (off < bytes.size)
        out.flush(); raw.fd.sync()
      }
      if (!tmp.renameTo(to)) throw IllegalStateException("could not finish the file")
    } finally { tmp.delete() }
  }

  /** Throws when a single bit has changed. */
  fun read(key: ByteArray, id: String): ByteArray = DataInputStream(place(id).inputStream().buffered()).use { d ->
    val magic = ByteArray(4).also(d::readFully); if (!magic.contentEquals(MAGIC)) throw NotTaken("damaged")
    val salt = ByteArray(16).also(d::readFully); val out = ByteArrayOutputStream(); var n = 0
    while (true) {
      val last = d.readBoolean(); val size = d.readInt(); if (size !in 16..PART + 16) throw NotTaken("damaged")
      out.write(cipher(Cipher.DECRYPT_MODE, key, salt, id, n++, last).doFinal(ByteArray(size).also(d::readFully)))
      if (last) break
    }
    if (d.read() != -1) throw NotTaken("damaged")
    out.toByteArray()
  }

  fun remove(id: String): Boolean { File(folder, "$id.part").delete(); val f = place(id); return f.delete() || !f.exists() }
  fun clear() { folder.listFiles()?.forEach { it.delete() } }
  fun names() = folder.list()?.toList() ?: emptyList()
}

/** The key for the user's files. It comes out of the vault key when the vault opens, and is wiped when it closes. */
internal object FileKey {
  @Volatile private var key: ByteArray? = null
  @Synchronized fun set(k: ByteArray) { key?.fill(0); key = k }
  @Synchronized fun wipe() { key?.fill(0); key = null }
  @Synchronized fun get(): ByteArray = key?.copyOf() ?: throw Failed("closed")
}

/**
 * What was picked, photographed or shared and is not yet part of a draft. It waits encrypted under a key that lives only in this process, so it can wait
 * while the vault is locked, and is unreadable after the app was closed.
 */
internal object Waiting {
  class Item(val id: String, val kind: String, val mime: String, val bytes: Int)
  const val COUNT = 45
  private const val TOTAL = 150L * 1024 * 1024
  private val key = random(32)
  private val items = LinkedHashMap<String, Item>()
  private var files: SealedFiles? = null
  private var lost = false
  @Volatile var tell: (() -> Unit)? = null
  /** Why the last share was not taken. Told once. */
  @Volatile private var refusal: String? = null
  fun refused(): String? = refusal.also { refusal = null }

  @Synchronized fun open(c: android.content.Context): SealedFiles = files ?: SealedFiles(File(c.noBackupFilesDir, "waiting")).also { f ->
    lost = f.names().isNotEmpty(); f.clear(); files = f
  }
  @Synchronized fun wasLost(c: android.content.Context): Boolean { open(c); return lost.also { lost = false } }
  @Synchronized fun list() = items.values.toList()
  fun add(c: android.content.Context, bytes: ByteArray, kind: String, mime: String): String {
    val f = open(c)
    synchronized(this) { if (items.size >= COUNT || items.values.sumOf { it.bytes.toLong() } + bytes.size > TOTAL) throw NotTaken("queue-full") }
    val id = UUID.randomUUID().toString(); f.write(key, id, bytes)
    synchronized(this) { items[id] = Item(id, kind, mime, bytes.size) }
    return id
  }
  @Synchronized fun item(id: String) = items[id] ?: throw NotTaken("unreadable")
  fun read(c: android.content.Context, id: String): ByteArray { item(id); return open(c).read(key, id) }
  @Synchronized fun drop(c: android.content.Context, id: String) { items.remove(id); open(c).remove(id) }

  /** What the bytes really are, whatever the other app said. */
  fun mimeOf(b: ByteArray): String? {
    fun has(at: Int, s: String) = b.size >= at + s.length && s.indices.all { b[at + it] == s[it].code.toByte() }
    return when {
      has(0, "%PDF-") -> "application/pdf"
      b.size > 3 && b[0] == 0xFF.toByte() && b[1] == 0xD8.toByte() && b[2] == 0xFF.toByte() -> "image/jpeg"
      has(1, "PNG\r\n") -> "image/png"
      has(0, "RIFF") && has(8, "WEBP") -> "image/webp"
      has(4, "ftyphei") || has(4, "ftypmif1") || has(4, "ftyphev") -> "image/heic"
      else -> null
    }
  }
  /** Copies one file of another app. Nothing of it touches the disk unencrypted. */
  fun fromUri(c: android.content.Context, uri: android.net.Uri): String {
    if (uri.scheme != "content") throw NotTaken("unreadable")
    val bytes = try { c.contentResolver.openInputStream(uri)?.use { SealedFiles.readAll(it) } } catch (e: NotTaken) { throw e } catch (_: Exception) { null } ?: throw NotTaken("unreadable")
    val mime = mimeOf(bytes) ?: throw NotTaken("type")
    return add(c, bytes, if (mime == "application/pdf") "pdf" else "image", mime)
  }

  private fun attempt(work: () -> Unit) { try { work() } catch (e: NotTaken) { refusal = e.why } catch (_: Exception) { refusal = "unreadable" } }

  /** From Android's share menu. Read at once, because the permission to read it ends with this screen. */
  fun fromShare(c: android.content.Context, intent: android.content.Intent?) {
    val action = intent?.action ?: return
    if (action != android.content.Intent.ACTION_SEND && action != android.content.Intent.ACTION_SEND_MULTIPLE) return
    if (intent.getBooleanExtra("unfoldit.taken", false)) return
    intent.putExtra("unfoldit.taken", true)
    @Suppress("DEPRECATION") val uris = if (action == android.content.Intent.ACTION_SEND) listOfNotNull(intent.getParcelableExtra<android.net.Uri>(android.content.Intent.EXTRA_STREAM))
      else intent.getParcelableArrayListExtra<android.net.Uri>(android.content.Intent.EXTRA_STREAM).orEmpty()
    val text = intent.getCharSequenceExtra(android.content.Intent.EXTRA_TEXT)?.toString()
    Thread {
      if (uris.isEmpty() && !text.isNullOrBlank()) attempt { text.toByteArray().let { if (it.size > 80 * 1024) throw NotTaken("too-large"); add(c, it, "text", "text/plain"); Unit } }
      for (u in uris.take(5)) attempt { fromUri(c, u); Unit }
      if (uris.size > 5) refusal = "queue-full"
      tell?.invoke()
    }.start()
  }
}
