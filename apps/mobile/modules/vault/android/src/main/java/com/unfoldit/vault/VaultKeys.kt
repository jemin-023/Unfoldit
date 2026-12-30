package com.unfoldit.vault

import android.os.Build
import android.os.SystemClock
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyPermanentlyInvalidatedException
import android.security.keystore.KeyProperties
import android.security.keystore.KeyProtection
import java.io.File
import java.security.GeneralSecurityException
import java.security.KeyStore
import java.security.MessageDigest
import java.security.UnrecoverableKeyException
import java.util.UUID
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.SecretKeySpec

/** cancelled | key-destroyed | wrong-code | unavailable | invalid-state */
internal class Failed(val reason: String) : Exception(reason)

/** Asks the user to unlock one cipher. */
internal fun interface Prompt { suspend fun unlock(cipher: Cipher): Cipher }

/**
 * The vault key is random and is stored only wrapped. App lock off: one wrapping that opens without asking.
 * App lock on: one that needs the user each time, and one that needs the recovery code.
 * A change is prepared in memory, proven to open, and then written in one step.
 */
internal class VaultKeys(folder: File, private val prefix: String, private val askUser: Boolean, private val prompt: Prompt, private val step: (String) -> Unit = {}) {
  private class Pending(val state: KeyState, val digest: ByteArray)

  private val file = KeyFile(folder)
  private val store = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
  private var pending: Pending? = null
  /** Gets the key for the user's files whenever the vault opens. The throwaway vaults of the self-test leave it out. */
  internal var opened: ((ByteArray) -> Unit)? = null
  /** The vault key after a recovery, so the lock can be set up again. Kept for a few minutes at most. */
  private var recovered: Pair<ByteArray, Long>? = null

  fun exists() = file.exists
  fun slots(): Set<String> = file.read()?.slots?.keys ?: emptySet()

  fun create(): String {
    if (file.exists) throw Failed("invalid-state")
    sweep(emptySet())
    val vaultKey = random(32)
    val id = UUID.randomUUID().toString()
    file.write(KeyState(id, mapOf("device" to deviceSlot(id, 1, vaultKey))))
    return databaseKey(vaultKey, id)
  }

  fun openDevice(): String { val s = state(); return databaseKey(deviceKey(s), s.vaultId) }
  suspend fun openLocked(): String { val s = state(); return databaseKey(lockedKey(s), s.vaultId) }
  fun openRecovery(code: String): String {
    val s = state()
    val key = codeKey(s, code)
    recovered = key to SystemClock.elapsedRealtime()
    return databaseKey(key, s.vaultId)
  }

  /** Prepares the lock and gives the code to write down. Nothing changes until [confirmCode]. */
  fun turnLockOn(): String {
    val s = state()
    val vaultKey = afterRecovery() ?: deviceKey(s)
    val code = random(RecoveryCode.BYTES)
    val version = nextVersion(s)
    dropPending()
    pending = Pending(KeyState(s.vaultId, mapOf("locked" to lockedSlot(s.vaultId, version, vaultKey), "recovery" to recoverySlot(s.vaultId, version, vaultKey, code))), digest(vaultKey))
    step("prepared")
    return RecoveryCode.show(code)
  }

  /** Needs a fresh unlock. The old code works until the new one is confirmed. */
  suspend fun newCode(): String {
    val s = state()
    val vaultKey = lockedKey(s)
    val code = random(RecoveryCode.BYTES)
    dropPending()
    pending = Pending(KeyState(s.vaultId, mapOf("locked" to s.slots.getValue("locked"), "recovery" to recoverySlot(s.vaultId, nextVersion(s), vaultKey, code))), digest(vaultKey))
    step("prepared")
    return RecoveryCode.show(code)
  }

  /** The code and the unlock must both open this vault before anything is replaced. */
  suspend fun confirmCode(code: String) {
    val p = pending ?: throw Failed("invalid-state")
    val before = state()
    if (!digest(codeKey(p.state, code)).contentEquals(p.digest)) throw Failed("wrong-code")
    step("code-proven")
    val locked = p.state.slots.getValue("locked")
    // A new code keeps the lock that was just used to ask for it.
    if (before.slots["locked"]?.alias != locked.alias && !digest(lockedKey(p.state)).contentEquals(p.digest)) throw Failed("invalid-state")
    step("lock-proven")
    if (pending !== p) throw Failed("cancelled")
    file.write(p.state)
    pending = null
    recovered = null
    step("written")
    sweep(p.state.aliases())
    if (store.aliases().toList().any { it.startsWith(prefix) && it !in p.state.aliases() }) throw Failed("invalid-state")
    step("old-removed")
  }

  /** Needs a fresh unlock, or a recovery a moment ago. */
  suspend fun turnLockOff() {
    val s = state()
    if ("locked" !in s.slots) throw Failed("invalid-state")
    val vaultKey = afterRecovery() ?: lockedKey(s)
    dropPending()
    val next = KeyState(s.vaultId, mapOf("device" to deviceSlot(s.vaultId, nextVersion(s), vaultKey)))
    step("prepared")
    if (!deviceKey(next).contentEquals(vaultKey)) throw Failed("invalid-state")
    step("device-proven")
    file.write(next)
    recovered = null
    step("written")
    sweep(next.aliases())
    step("old-removed")
  }

  /** Called when the app locks, or when a set-up is left. */
  fun forget() { dropPending(); recovered?.first?.fill(0); recovered = null }

  /** Only for "Delete everything". */
  fun destroy() { forget(); file.delete(); sweep(emptySet()) }

  /** Removes keys left behind by a change that was cut off. */
  fun tidy() { if (pending == null) runCatching { file.read() }.getOrNull()?.let { sweep(it.aliases()) } }

  // The self-test and the rehearsal on the self-test app use these.
  internal fun removeLockedKey() { state().slots["locked"]?.let { store.deleteEntry(it.alias) } ?: throw Failed("invalid-state") }
  internal val keyFile get() = file

  private fun state() = file.read() ?: throw Failed("invalid-state")
  private fun KeyState.aliases() = slots.values.map { it.alias }.filter { it.isNotEmpty() }.toSet()
  private fun nextVersion(s: KeyState) = s.slots.values.maxOf { it.version } + 1
  private fun digest(b: ByteArray) = MessageDigest.getInstance("SHA-256").digest(b)
  private fun databaseKey(vaultKey: ByteArray, vaultId: String): String {
    opened?.invoke(Hkdf.derive(vaultKey, vaultId.toByteArray(), Purpose.FILES.toByteArray(), 32))
    return Hkdf.derive(vaultKey, vaultId.toByteArray(), Purpose.DATABASE.toByteArray(), 32).hex()
  }
  private fun afterRecovery() = recovered?.takeIf { SystemClock.elapsedRealtime() - it.second < 10 * 60_000 }?.first
  private fun newAlias(slot: String) = "$prefix$slot.${UUID.randomUUID()}"
  private fun sweep(keep: Set<String>) { for (a in store.aliases().toList()) if (a.startsWith(prefix) && a !in keep) store.deleteEntry(a) }
  private fun dropPending() {
    val p = pending ?: return
    pending = null
    val keep = file.read()?.aliases() ?: emptySet()
    for (a in p.state.aliases()) if (a !in keep) store.deleteEntry(a)
  }

  private fun key(alias: String): SecretKey = try {
    store.getKey(alias, null) as? SecretKey ?: throw Failed("key-destroyed")
  } catch (_: UnrecoverableKeyException) { throw Failed("key-destroyed") }

  private fun deviceSlot(vaultId: String, version: Int, vaultKey: ByteArray): Slot {
    val alias = newAlias("device")
    val made = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore").run {
      init(KeyGenParameterSpec.Builder(alias, KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT).setKeySize(256)
        .setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).build())
      generateKey()
    }
    return Slot(version, alias, Seal.close(made, vaultKey, Seal.label(vaultId, "device", version)))
  }

  private fun deviceKey(s: KeyState): ByteArray {
    val slot = s.slots["device"] ?: throw Failed("invalid-state")
    return Seal.openOrNull(key(slot.alias), slot.sealed, Seal.label(s.vaultId, "device", slot.version)) ?: throw Failed("invalid-state")
  }

  /** The wrapping key is made here and handed to Android, so setting up needs one unlock (the proof) and not two. */
  private fun lockedSlot(vaultId: String, version: Int, vaultKey: ByteArray): Slot {
    if (askUser && Build.VERSION.SDK_INT < 30) throw Failed("unavailable")
    val alias = newAlias("locked")
    val raw = random(32)
    val sealed = Seal.close(SecretKeySpec(raw, "AES"), vaultKey, Seal.label(vaultId, "locked", version))
    val rules = KeyProtection.Builder(KeyProperties.PURPOSE_DECRYPT).setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
    if (askUser) {
      rules.setUserAuthenticationRequired(true)
      if (Build.VERSION.SDK_INT >= 30) rules.setUserAuthenticationParameters(0, KeyProperties.AUTH_BIOMETRIC_STRONG or KeyProperties.AUTH_DEVICE_CREDENTIAL)
    }
    try {
      store.setEntry(alias, KeyStore.SecretKeyEntry(SecretKeySpec(raw, "AES")), rules.build())
    } catch (_: GeneralSecurityException) { throw Failed("unavailable") } finally { raw.fill(0) } // for example, no screen lock is set
    return Slot(version, alias, sealed)
  }

  private suspend fun lockedKey(s: KeyState): ByteArray {
    val slot = s.slots["locked"] ?: throw Failed("invalid-state")
    val cipher = try { Seal.opener(key(slot.alias), slot.sealed) } catch (_: KeyPermanentlyInvalidatedException) { throw Failed("key-destroyed") }
    val ready = prompt.unlock(cipher)
    return try { Seal.finish(ready, slot.sealed, Seal.label(s.vaultId, "locked", slot.version)) } catch (_: GeneralSecurityException) { throw Failed("invalid-state") }
  }

  private fun fromCode(vaultId: String, code: ByteArray) = SecretKeySpec(Hkdf.derive(code, vaultId.toByteArray(), Purpose.RECOVERY.toByteArray(), 32), "AES")
  private fun recoverySlot(vaultId: String, version: Int, vaultKey: ByteArray, code: ByteArray) =
    Slot(version, "", Seal.close(fromCode(vaultId, code), vaultKey, Seal.label(vaultId, "recovery", version)))

  private fun codeKey(s: KeyState, code: String): ByteArray {
    val slot = s.slots["recovery"] ?: throw Failed("invalid-state")
    val bytes = RecoveryCode.read(code) ?: throw Failed("wrong-code")
    return Seal.openOrNull(fromCode(s.vaultId, bytes), slot.sealed, Seal.label(s.vaultId, "recovery", slot.version)) ?: throw Failed("wrong-code")
  }
}
