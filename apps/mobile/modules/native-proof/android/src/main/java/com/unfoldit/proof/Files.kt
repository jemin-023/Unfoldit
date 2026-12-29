package com.unfoldit.proof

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
