package com.unfoldit.vault

import android.system.Os
import android.system.OsConstants
import android.util.Base64
import org.json.JSONObject
import java.io.File
import java.io.FileOutputStream

/** One way to open the vault. `alias` names the Android key, and is empty for the recovery code. */
internal class Slot(val version: Int, val alias: String, val sealed: Sealed)

/** Only a finished state is ever written. A change that was cut off leaves the last finished one. */
internal class KeyState(val vaultId: String, val slots: Map<String, Slot>)

internal class KeyFile(folder: File) {
  private val folder = folder.apply { mkdirs() }
  private val file = File(folder, "keys.json")

  val exists get() = file.exists()

  /** Null when there is no vault. A damaged file is an error, never an empty vault. */
  fun read(): KeyState? {
    if (!file.exists()) return null
    try {
      val json = JSONObject(file.readText())
      require(json.getInt("format") == 1)
      val slots = json.getJSONObject("slots")
      val found = slots.keys().asSequence().associateWith { name ->
        val s = slots.getJSONObject(name)
        Slot(s.getInt("version"), s.getString("alias"), Sealed(decode(s.getString("iv")), decode(s.getString("key"))))
      }
      require(found.keys == setOf("device") || found.keys == setOf("locked", "recovery"))
      return KeyState(json.getString("vaultId"), found)
    } catch (e: Exception) {
      throw Failed("invalid-state")
    }
  }

  fun write(state: KeyState) {
    val slots = JSONObject()
    for ((name, s) in state.slots) slots.put(name, JSONObject().put("version", s.version).put("alias", s.alias).put("iv", encode(s.sealed.iv)).put("key", encode(s.sealed.body)))
    val next = File(folder, "keys.new")
    FileOutputStream(next).use { it.write(JSONObject().put("format", 1).put("vaultId", state.vaultId).put("slots", slots).toString().toByteArray()); it.fd.sync() }
    Os.rename(next.path, file.path)
    val dir = Os.open(folder.path, OsConstants.O_RDONLY, 0)
    try { Os.fsync(dir) } finally { Os.close(dir) }
  }

  fun delete() { File(folder, "keys.new").delete(); file.delete() }

  /** For the self-test, which damages a copy on purpose. */
  internal fun raw() = file.readText()
  internal fun rawWrite(text: String) = file.writeText(text)

  private fun encode(b: ByteArray) = Base64.encodeToString(b, Base64.NO_WRAP)
  private fun decode(s: String) = Base64.decode(s, Base64.NO_WRAP)
}
