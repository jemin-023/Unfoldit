package com.unfoldit.proof

import java.io.File
import java.io.InputStream
import java.security.MessageDigest

internal const val NOTICE = "2026-12-15_extension.pdf"

internal fun sha256(input: InputStream): String {
  val digest = MessageDigest.getInstance("SHA-256")
  val buffer = ByteArray(64 * 1024)
  while (true) {
    val n = input.read(buffer)
    if (n < 0) break
    digest.update(buffer, 0, n)
  }
  return digest.digest().joinToString("") { "%02x".format(it) }
}

/** Reads in blocks that overlap, so a large file never fills memory and a match across two blocks is not lost. */
internal fun containsText(file: File, text: String): Boolean {
  val needles = listOf(Charsets.UTF_8, Charsets.UTF_16LE).map { String(text.toByteArray(it), Charsets.ISO_8859_1) }
  val keep = needles.maxOf { it.length }
  file.inputStream().use { input ->
    val buffer = ByteArray(1 shl 20)
    var tail = ""
    while (true) {
      val n = input.read(buffer)
      if (n < 0) return false
      val block = tail + String(buffer, 0, n, Charsets.ISO_8859_1)
      if (needles.any { block.contains(it) }) return true
      tail = block.takeLast(keep)
    }
  }
}
