package com.unfoldit.vault

import java.security.GeneralSecurityException
import java.security.SecureRandom
import javax.crypto.Cipher
import javax.crypto.Mac
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec
import javax.crypto.spec.SecretKeySpec

internal fun random(size: Int) = ByteArray(size).also { SecureRandom().nextBytes(it) }
internal fun ByteArray.hex() = joinToString("") { "%02x".format(it) }
internal fun String.unhex() = chunked(2).map { it.toInt(16).toByte() }.toByteArray()

/** RFC 5869 with SHA-256. The self-test compares it with the published values. */
internal object Hkdf {
  private fun mac(key: ByteArray, vararg parts: ByteArray): ByteArray = Mac.getInstance("HmacSHA256").run {
    init(SecretKeySpec(if (key.isEmpty()) ByteArray(32) else key, "HmacSHA256"))
    parts.forEach { update(it) }
    doFinal()
  }

  fun derive(secret: ByteArray, salt: ByteArray, info: ByteArray, size: Int): ByteArray {
    val prk = mac(salt, secret)
    var out = ByteArray(0)
    var last = ByteArray(0)
    var i = 1
    while (out.size < size) {
      last = mac(prk, last, info, byteArrayOf(i++.toByte()))
      out += last
    }
    return out.copyOf(size)
  }
}

/** What is derived from the vault key. Names are never reused for another purpose. */
internal object Purpose {
  const val DATABASE = "unfoldit/database/v1"
  /** For the user's papers, see SealedFiles. */
  const val FILES = "unfoldit/files/v1"
  const val RECOVERY = "unfoldit/recovery/v1"
}

/** 160 random bits as 32 letters and digits. I, L, O and U are left out, because they are easily misread. */
internal object RecoveryCode {
  private const val LETTERS = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"
  const val BYTES = 20

  fun show(bytes: ByteArray): String {
    require(bytes.size == BYTES)
    val bits = bytes.joinToString("") { (it.toInt() and 0xff).toString(2).padStart(8, '0') }
    return bits.chunked(5).map { LETTERS[it.toInt(2)] }.joinToString("").chunked(4).joinToString("-")
  }

  /** Null when it cannot be a code at all. */
  fun read(text: String): ByteArray? {
    val clean = text.uppercase().filterNot { it.isWhitespace() || it == '-' }.map { when (it) { 'O' -> '0'; 'I', 'L' -> '1'; else -> it } }
    if (clean.size != 32 || clean.any { it !in LETTERS }) return null
    return clean.joinToString("") { LETTERS.indexOf(it).toString(2).padStart(5, '0') }.chunked(8).map { it.toInt(2).toByte() }.toByteArray()
  }
}

internal class Sealed(val iv: ByteArray, val body: ByteArray)

/** AES-256-GCM. The label names the vault, the slot and its version, so a wrapped key cannot be moved to another place. */
internal object Seal {
  private const val NAME = "AES/GCM/NoPadding"

  fun label(vaultId: String, slot: String, version: Int) = "unfoldit-vault|1|$vaultId|$slot|$version".toByteArray()

  fun close(key: SecretKey, plain: ByteArray, label: ByteArray): Sealed {
    val cipher = Cipher.getInstance(NAME)
    cipher.init(Cipher.ENCRYPT_MODE, key)
    cipher.updateAAD(label)
    return Sealed(cipher.iv, cipher.doFinal(plain))
  }

  /** Ready to open, but nothing has been read yet. A key that needs the user is unlocked between this and [finish]. */
  fun opener(key: SecretKey, sealed: Sealed): Cipher =
    Cipher.getInstance(NAME).apply { init(Cipher.DECRYPT_MODE, key, GCMParameterSpec(128, sealed.iv)) }

  fun finish(cipher: Cipher, sealed: Sealed, label: ByteArray): ByteArray {
    cipher.updateAAD(label)
    return cipher.doFinal(sealed.body)
  }

  fun openOrNull(key: SecretKey, sealed: Sealed, label: ByteArray): ByteArray? =
    try { finish(opener(key, sealed), sealed, label) } catch (_: GeneralSecurityException) { null }
}
