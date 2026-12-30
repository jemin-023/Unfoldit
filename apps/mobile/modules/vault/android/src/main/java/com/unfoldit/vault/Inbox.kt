package com.unfoldit.vault

import org.json.JSONObject
import java.io.File
import java.io.FileOutputStream

/** What the phone holds of one public list. Written after the app itself took a list in. */
internal class Held(val seq: Int, val made: String, val revoked: Set<String>) {
  fun text() = JSONObject().put("seq", seq).put("made", made).put("revoked", org.json.JSONArray(revoked.toList())).toString()
  companion object {
    val NOTHING = Held(0, "", emptySet())
    fun read(text: String?): Held = try { JSONObject(text!!).let { o -> Held(o.getInt("seq"), o.getString("made"), o.getJSONArray("revoked").let { a -> (0 until a.length()).map(a::getString).toSet() }) } } catch (e: Exception) { NOTHING }
  }
}

/**
 * Public answers that were fetched while the app was closed, exactly as the server sent them: path and body. There is no place for anything about the user.
 * The app checks all of it again before it is kept, so a file that was changed here changes nothing.
 */
internal class Inbox(private val folder: File) {
  private fun file(bundle: String): File { require(BUNDLE.matches(bundle)); return File(folder, "$bundle.json") }
  /** Whole or not at all: the older one stays until the new one is complete on the disk. */
  fun write(bundle: String, answers: Map<String, String>, step: () -> Unit = {}) {
    folder.mkdirs()
    val to = file(bundle)
    val part = File(folder, "$bundle.part")
    FileOutputStream(part).use { it.write(JSONObject(answers).toString().toByteArray()); it.fd.sync() }
    step()
    if (!part.renameTo(to)) throw java.io.IOException("not renamed")
  }
  fun read(bundle: String): Map<String, String>? = try {
    val f = file(bundle)
    if (!f.exists() || f.length() > LIMIT * 2) null else JSONObject(f.readText()).let { o -> o.keys().asSequence().associateWith(o::getString) }
  } catch (e: Exception) { null }
  fun clear(bundle: String) { file(bundle).delete(); File(folder, "$bundle.part").delete() }
  fun clearAll() { folder.listFiles()?.forEach { it.delete() } }
  companion object { const val LIMIT = 4_000_000; val BUNDLE = Regex("[a-z0-9-]{1,40}") }
}
