package com.unfoldit.vault

import org.json.JSONObject
import java.io.File
import java.security.KeyStore
import java.util.UUID

/** Runs on throwaway keys in the self-test app. The locked slot here does not ask the user, so every crash point can be tried. */
internal class SelfTest(private val base: File) {
  private val results = linkedMapOf<String, String>()
  private class Crash : Exception()

  private suspend fun check(name: String, work: suspend () -> Unit) {
    results[name] = try { work(); "ok" } catch (e: Throwable) { "FAIL ${e.javaClass.simpleName}: ${(e as? Failed)?.reason ?: e.message}" }
  }
  private suspend fun refused(reason: String, work: suspend () -> Unit) {
    val got = try { work(); "nothing" } catch (e: Failed) { e.reason }
    check(got == reason) { "expected $reason, got $got" }
  }
  private fun same(a: Any?, b: Any?) = check(a == b) { "values differ" }

  private class Place(val folder: File, val prefix: String)
  private val places = mutableListOf<Place>()
  private fun place() = Place(File(base, UUID.randomUUID().toString()), "unfoldit.selftest.${UUID.randomUUID()}.").also { places += it }
  private fun keys(p: Place, step: (String) -> Unit = {}) = VaultKeys(p.folder, p.prefix, false, { it }, step)
  private fun aliases(p: Place) = KeyStore.getInstance("AndroidKeyStore").run { load(null); aliases().toList().filter { it.startsWith(p.prefix) } }

  /** Changes one part of one slot in the key file. */
  private fun damage(k: VaultKeys, change: (JSONObject) -> Unit) = k.keyFile.rawWrite(JSONObject(k.keyFile.raw()).also(change).toString())
  private fun flip(s: JSONObject, field: String) {
    val b = android.util.Base64.decode(s.getString(field), android.util.Base64.NO_WRAP)
    b[0] = (b[0].toInt() xor 1).toByte()
    s.put(field, android.util.Base64.encodeToString(b, android.util.Base64.NO_WRAP))
  }

  suspend fun run(): Map<String, String> {
    try { all() } finally { for (p in places) keys(p).destroy(); base.deleteRecursively() }
    return results
  }

  private suspend fun all() {
    check("derivation matches RFC 5869") {
      same(Hkdf.derive("0b".repeat(22).unhex(), "000102030405060708090a0b0c".unhex(), "f0f1f2f3f4f5f6f7f8f9".unhex(), 42).hex(),
        "3cb25f25faacd57a90434f64d0362f2a2d2d0a90cf1a5a4c5db02d56ecc4c5bf34007208d5b887185865")
      same(Hkdf.derive("0b".repeat(22).unhex(), ByteArray(0), ByteArray(0), 42).hex(),
        "8da4e775a563c18f715f802a063c5a31b8a11f5c5ee1879ec3454e5f3c738d2d9d201395faa4b61a96c8")
    }
    check("code survives writing down") {
      val b = random(RecoveryCode.BYTES)
      val shown = RecoveryCode.show(b)
      check(shown.length == 39 && RecoveryCode.read(shown.lowercase().replace('0', 'o').replace('-', ' ')).contentEquals(b))
      check(RecoveryCode.read(shown.dropLast(1)) == null && RecoveryCode.read("") == null)
    }
    check("create and reopen") {
      val p = place()
      val key = keys(p).create()
      same(key.length, 64)
      same(keys(p).openDevice(), key)
      refused("invalid-state") { keys(p).create() }
      refused("invalid-state") { keys(p).openLocked() }
      refused("invalid-state") { keys(p).openRecovery(RecoveryCode.show(random(20))) }
    }
    check("lock on, code, lock off") {
      val p = place()
      val key = keys(p).create()
      val k = keys(p)
      val code = k.turnLockOn()
      same(k.slots(), setOf("device"))
      refused("wrong-code") { k.confirmCode(RecoveryCode.show(random(20))) }
      refused("wrong-code") { k.confirmCode(code.dropLast(5)) }
      same(keys(p).openDevice(), key)
      k.confirmCode(code)
      same(k.slots(), setOf("locked", "recovery"))
      same(aliases(p).size, 1)
      refused("invalid-state") { keys(p).openDevice() }
      same(keys(p).openLocked(), key)
      same(keys(p).openRecovery(code), key)
      refused("wrong-code") { keys(p).openRecovery(RecoveryCode.show(random(20))) }
      val again = k.newCode()
      same(keys(p).openRecovery(code), key)
      k.confirmCode(again)
      refused("wrong-code") { keys(p).openRecovery(code) }
      same(keys(p).openRecovery(again), key)
      same(keys(p).openLocked(), key)
      k.turnLockOff()
      same(k.slots(), setOf("device"))
      refused("invalid-state") { keys(p).openLocked() }
      refused("invalid-state") { keys(p).openRecovery(again) }
      same(keys(p).openDevice(), key)
      same(aliases(p).size, 1)
    }
    check("leaving a set-up changes nothing") {
      val p = place()
      val key = keys(p).create()
      val k = keys(p)
      val code = k.turnLockOn()
      k.forget()
      refused("invalid-state") { k.confirmCode(code) }
      same(k.openDevice(), key)
      same(aliases(p).size, 1)
    }
    check("lost device key, simulated") {
      val p = place()
      val key = keys(p).create()
      val k = keys(p)
      val code = k.turnLockOn()
      k.confirmCode(code)
      k.removeLockedKey()
      refused("key-destroyed") { keys(p).openLocked() }
      refused("key-destroyed") { keys(p).turnLockOff() }
      refused("invalid-state") { keys(p).openDevice() }
      refused("wrong-code") { keys(p).openRecovery(RecoveryCode.show(random(20))) }
      same(k.slots(), setOf("locked", "recovery"))
      val back = keys(p)
      same(back.openRecovery(code), key)
      val fresh = back.turnLockOn()
      back.confirmCode(fresh)
      same(keys(p).openLocked(), key)
      same(keys(p).openRecovery(fresh), key)
      refused("wrong-code") { keys(p).openRecovery(code) }
      refused("key-destroyed") { keys(place().also { q -> val x = keys(q); x.create(); x.keyFile.read()!!.slots.values.forEach { s -> KeyStore.getInstance("AndroidKeyStore").run { load(null); deleteEntry(s.alias) } } }).openDevice() }
    }
    check("a changed byte, slot or vault is refused") {
      val p = place()
      val k = keys(p)
      k.create()
      val good = k.keyFile.raw()
      for (field in listOf("key", "iv")) { damage(k) { flip(it.getJSONObject("slots").getJSONObject("device"), field) }; refused("invalid-state") { k.openDevice() }; k.keyFile.rawWrite(good) }
      damage(k) { it.put("vaultId", UUID.randomUUID().toString()) }; refused("invalid-state") { k.openDevice() }; k.keyFile.rawWrite(good)
      damage(k) { it.getJSONObject("slots").getJSONObject("device").put("version", 2) }; refused("invalid-state") { k.openDevice() }; k.keyFile.rawWrite(good)
      damage(k) { val s = it.getJSONObject("slots"); s.put("other", s.remove("device")) }; refused("invalid-state") { k.openDevice() }; k.keyFile.rawWrite(good)
      k.keyFile.rawWrite(good.dropLast(9)); refused("invalid-state") { k.openDevice() }; refused("invalid-state") { k.create() }; k.keyFile.rawWrite(good)
      k.openDevice()
      val code = k.turnLockOn()
      k.confirmCode(code)
      val locked = k.keyFile.raw()
      damage(k) { val s = it.getJSONObject("slots"); val a = s.getJSONObject("locked"); val b = s.getJSONObject("recovery"); s.put("locked", b.put("alias", a.getString("alias"))).put("recovery", JSONObject(locked).getJSONObject("slots").getJSONObject("locked")) }
      refused("invalid-state") { k.openLocked() }
      refused("wrong-code") { k.openRecovery(code) }
      k.keyFile.rawWrite(locked)
      damage(k) { flip(it.getJSONObject("slots").getJSONObject("recovery"), "key") }
      refused("wrong-code") { k.openRecovery(code) }
    }
    // After a crash, one state holds in full: every way in that it names works, and every other way is refused.
    suspend fun holds(p: Place, key: String, code: String?) {
      val k = keys(p)
      k.tidy()
      when (k.slots()) {
        setOf("device") -> { same(k.openDevice(), key); refused("invalid-state") { k.openLocked() }; if (code != null) refused("invalid-state") { k.openRecovery(code) } }
        setOf("locked", "recovery") -> { same(k.openLocked(), key); same(k.openRecovery(code!!), key); refused("invalid-state") { k.openDevice() } }
        else -> error("no way in")
      }
      same(aliases(p).size, 1)
    }
    for (at in listOf("prepared", "code-proven", "lock-proven", "written", "old-removed")) check("crash turning the lock on: $at") {
      val p = place()
      val key = keys(p).create()
      var code: String? = null
      val k = keys(p) { if (it == at) throw Crash() }
      try { code = k.turnLockOn(); k.confirmCode(code) } catch (_: Crash) {}
      holds(p, key, code)
      same(keys(p).slots(), if (at == "written" || at == "old-removed") setOf("locked", "recovery") else setOf("device"))
    }
    for (at in listOf("prepared", "device-proven", "written", "old-removed")) check("crash turning the lock off: $at") {
      val p = place()
      val key = keys(p).create()
      val k = keys(p)
      val code = k.turnLockOn()
      k.confirmCode(code)
      try { keys(p) { if (it == at) throw Crash() }.turnLockOff() } catch (_: Crash) {}
      holds(p, key, code)
      same(keys(p).slots(), if (at == "written" || at == "old-removed") setOf("device") else setOf("locked", "recovery"))
    }
    for (at in listOf("prepared", "code-proven", "lock-proven", "written", "old-removed")) check("crash changing the code: $at") {
      val p = place()
      val key = keys(p).create()
      val k = keys(p)
      val old = k.turnLockOn()
      k.confirmCode(old)
      var fresh: String? = null
      val broken = keys(p) { if (it == at) throw Crash() }
      try { fresh = broken.newCode(); broken.confirmCode(fresh) } catch (_: Crash) {}
      val now = if (at == "written" || at == "old-removed") fresh!! else old
      holds(p, key, now)
      if (fresh != null) refused("wrong-code") { keys(p).openRecovery(if (now == old) fresh!! else old) }
    }
  }
}
