package com.unfoldit.vault

import android.content.Context
import android.os.Build
import android.os.ParcelFileDescriptor
import android.system.Os
import android.system.OsConstants
import java.io.ByteArrayOutputStream
import java.io.File
import java.util.zip.CRC32
import java.util.zip.Deflater

/** Made-up pages for the self-test app's reading trial, and the ways to hand them over. Nothing here touches a person's files. */
internal object TrialFiles {
  /** A PDF with one text page per entry, each as tall as `pageHeight` points, and an unused stream of `pad` bytes to make the file big. */
  fun pdf(pages: List<List<String>>, pageHeight: Int = 792, pad: Int = 0): ByteArray {
    val out = ByteArrayOutputStream(); val offsets = ArrayList<Int>()
    fun w(s: String) = out.write(s.toByteArray(Charsets.ISO_8859_1))
    fun obj(body: String) { offsets.add(out.size()); w("${offsets.size} 0 obj\n$body\nendobj\n") }
    w("%PDF-1.4\n")
    obj("<< /Type /Catalog /Pages 2 0 R >>")
    obj("<< /Type /Pages /Kids [${pages.indices.joinToString(" ") { "${4 + it * 2} 0 R" }}] /Count ${pages.size} >>")
    obj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>")
    for ((i, lines) in pages.withIndex()) {
      obj("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 $pageHeight] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + i * 2} 0 R >>")
      val text = lines.mapIndexed { n, l -> "BT /F1 12 Tf 1 0 0 1 56 ${pageHeight - 72 - n * 22} Tm (${l.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")}) Tj ET" }.joinToString("\n")
      obj("<< /Length ${text.length} >>\nstream\n$text\nendstream")
    }
    if (pad > 0) { offsets.add(out.size()); w("${offsets.size} 0 obj\n<< /Length $pad >>\nstream\n"); out.write(ByteArray(pad) { 0x20 }); w("\nendstream\nendobj\n") }
    val xref = out.size()
    w("xref\n0 ${offsets.size + 1}\n0000000000 65535 f \n"); for (o in offsets) w("%010d 00000 n \n".format(o))
    w("trailer\n<< /Size ${offsets.size + 1} /Root 1 0 R >>\nstartxref\n$xref\n%%EOF\n")
    return out.toByteArray()
  }

  /** Twelve ordinary pages, each with a few made-up lines. */
  fun twelve(): List<List<String>> = (1..12).map { n -> listOf("Made-up notice, page $n of 12", "The fee is 4,500 rupees and is due on 20 December 2026.", "Late payment adds 62% to the fee.", "This page is a test and says nothing about anyone.") }

  /** A grey PNG of the given size, all white, written row by row so no big picture is ever held. */
  fun png(file: File, width: Int, height: Int) {
    val idat = ByteArrayOutputStream(); val def = Deflater(6); val row = ByteArray(width + 1) { 0xFF.toByte() }.also { it[0] = 0 }; val buf = ByteArray(1 shl 16)
    for (y in 0 until height) { def.setInput(row); while (!def.needsInput()) { val n = def.deflate(buf); idat.write(buf, 0, n) } }
    def.finish(); while (!def.finished()) { val n = def.deflate(buf); idat.write(buf, 0, n) }; def.end()
    file.outputStream().buffered().use { o ->
      fun chunk(type: String, data: ByteArray) {
        val head = type.toByteArray(); val crc = CRC32().apply { update(head); update(data) }
        o.write(be(data.size)); o.write(head); o.write(data); o.write(be(crc.value.toInt()))
      }
      o.write(byteArrayOf(0x89.toByte(), 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A))
      chunk("IHDR", be(width) + be(height) + byteArrayOf(8, 0, 0, 0, 0))
      chunk("IDAT", idat.toByteArray()); chunk("IEND", ByteArray(0))
    }
  }
  private fun be(v: Int) = byteArrayOf((v ushr 24).toByte(), (v ushr 16).toByte(), (v ushr 8).toByte(), v.toByte())

  /** Puts the bytes in memory that has no file name, sealed against change, and returns a descriptor at the start. This API needs Android 14; older phones need a small native call. */
  fun memfd(bytes: ByteArray, name: String = "page"): ParcelFileDescriptor {
    check(Build.VERSION.SDK_INT >= 34) { "memfd_create from Java needs Android 14" }
    val fd = Os.memfd_create(name, 2) // MFD_ALLOW_SEALING
    try {
      var off = 0; while (off < bytes.size) off += Os.write(fd, bytes, off, minOf(bytes.size - off, 1 shl 20))
      Os.lseek(fd, 0, OsConstants.SEEK_SET)
      Os.fcntlInt(fd, 1033, 0x0F) // F_ADD_SEALS: seal, shrink, grow, write
      return ParcelFileDescriptor.dup(fd)
    } finally { Os.close(fd) }
  }

  /** Where the descriptor really points, as the kernel says it. */
  fun link(fd: ParcelFileDescriptor): String = try { Os.readlink("/proc/self/fd/${fd.fd}") } catch (e: Exception) { "unknown" }

  /** Every file and folder in the app's own places, with sizes. Names only; used to see what a run left behind. */
  fun tree(c: Context): Map<String, Long> {
    val roots = listOfNotNull(c.filesDir, c.cacheDir, c.noBackupFilesDir, c.codeCacheDir, c.getExternalFilesDir(null), c.externalCacheDir)
    val base = c.dataDir.path
    return roots.flatMap { it.walkTopDown().toList() }.associate { it.path.removePrefix(base) to (if (it.isFile) it.length() else -1L) }
  }
}
