package com.unfoldit.vault.reader

import android.content.Context
import android.content.SharedPreferences
import android.graphics.Bitmap
import com.google.android.gms.tasks.Tasks
import com.google.mlkit.common.internal.CommonComponentRegistrar
import com.google.mlkit.common.sdkinternal.MlKitContext
import com.google.mlkit.vision.common.internal.VisionCommonRegistrar
import com.google.mlkit.vision.text.internal.TextRegistrar
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.text.Text
import com.google.mlkit.vision.text.TextRecognition
import com.google.mlkit.vision.text.TextRecognizer
import com.google.mlkit.vision.text.devanagari.DevanagariTextRecognizerOptions
import com.google.mlkit.vision.text.latin.TextRecognizerOptions
import org.json.JSONArray
import org.json.JSONObject
import java.util.concurrent.TimeUnit

/** Offline reading of one drawn page. Runs only in the reader process. */
internal object Ocr {
  private var started = false
  private val recognizers = HashMap<String, TextRecognizer>()

  /**
   * The library normally starts itself from a content provider, which an isolated process does not run. Starting it by hand with MlKit.initialize
   * finds its parts through the package manager's service list, which an isolated process cannot read: reading then fails with a NullPointerException
   * inside the recognizer. So the three parts are named here, and nothing is looked up.
   */
  fun start(c: Context) {
    if (started) return
    quietUsageThread()
    MlKitContext.initializeIfNeeded(Alone(c.applicationContext ?: c), listOf(CommonComponentRegistrar(), VisionCommonRegistrar(), TextRegistrar()))
    started = true
  }

  /** The library also counts its own use, on a thread named GoogleApiHandler that asks Android for things an isolated process may not have. Its failure must not end the reader. */
  private fun quietUsageThread() {
    val before = Thread.getDefaultUncaughtExceptionHandler()
    Thread.setDefaultUncaughtExceptionHandler { t, e -> if (t.name == "GoogleApiHandler" && e is SecurityException) Unit else before?.uncaughtException(t, e) }
  }

  private fun recognizer(engine: String) = recognizers.getOrPut(engine) {
    if (engine == "devanagari") TextRecognition.getClient(DevanagariTextRecognizerOptions.Builder().build()) else TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS)
  }

  fun close() { recognizers.values.forEach { it.close() }; recognizers.clear() }

  /** A RawLine list as of page.ts: boxes are parts of the page, 0 to 1. */
  fun read(c: Context, bitmap: Bitmap, engine: String): JSONObject {
    start(c)
    val text = Tasks.await(recognizer(engine).process(InputImage.fromBitmap(bitmap, 0)), 30, TimeUnit.SECONDS)
    val w = bitmap.width.toDouble(); val h = bitmap.height.toDouble()
    val lines = JSONArray(); var words = 0
    for (block in text.textBlocks) for (line in block.lines) {
      val ws = JSONArray()
      for (e in line.elements) { words++; ws.put(JSONObject().put("text", e.text).put("box", box(e.boundingBox, w, h)).put("confidence", if (e.confidence > 0f) round(e.confidence.toDouble()) else JSONObject.NULL)) }
      lines.put(JSONObject().put("text", line.text).put("box", box(line.boundingBox, w, h)).put("angle", round(line.angle.toDouble())).put("words", ws))
    }
    val out = JSONObject().put("state", "done").put("lines", lines)
    if (words > Limits.WORDS || out.toString().toByteArray().size > Limits.OUTPUT_BYTES) return JSONObject().put("state", "too-much-text")
    return out
  }

  private fun round(d: Double) = Math.round(d * 1e4) / 1e4
  private fun box(r: android.graphics.Rect?, w: Double, h: Double): JSONArray {
    if (r == null) return JSONArray(listOf(0, 0, 0, 0))
    fun f(v: Double) = (v.coerceIn(0.0, 1.0) * 1e5).toInt() / 1e5
    return JSONArray(listOf(f(r.left / w), f(r.top / h), f(r.width() / w), f(r.height() / h)))
  }
}

/** The reader has no folder to keep settings in, so the library gets settings that live in memory and end with the process. */
private class Alone(base: Context) : android.content.ContextWrapper(base) {
  private val kept = HashMap<String, SharedPreferences>()
  override fun getApplicationContext(): Context = this
  override fun getSharedPreferences(name: String?, mode: Int): SharedPreferences = synchronized(kept) { kept.getOrPut(name ?: "") { InMemory() } }
}

private class InMemory : SharedPreferences {
  private val map = java.util.concurrent.ConcurrentHashMap<String, Any>()
  override fun getAll(): Map<String, *> = HashMap(map)
  override fun getString(k: String, d: String?) = map[k] as? String ?: d
  @Suppress("UNCHECKED_CAST") override fun getStringSet(k: String, d: Set<String>?) = map[k] as? Set<String> ?: d
  override fun getInt(k: String, d: Int) = map[k] as? Int ?: d
  override fun getLong(k: String, d: Long) = map[k] as? Long ?: d
  override fun getFloat(k: String, d: Float) = map[k] as? Float ?: d
  override fun getBoolean(k: String, d: Boolean) = map[k] as? Boolean ?: d
  override fun contains(k: String) = map.containsKey(k)
  override fun registerOnSharedPreferenceChangeListener(l: SharedPreferences.OnSharedPreferenceChangeListener?) = Unit
  override fun unregisterOnSharedPreferenceChangeListener(l: SharedPreferences.OnSharedPreferenceChangeListener?) = Unit
  override fun edit() = object : SharedPreferences.Editor {
    private val todo = ArrayList<() -> Unit>()
    private fun put(k: String, v: Any?) = apply { todo.add { if (v == null) map.remove(k) else map[k] = v } }
    override fun putString(k: String, v: String?) = put(k, v)
    override fun putStringSet(k: String, v: Set<String>?) = put(k, v)
    override fun putInt(k: String, v: Int) = put(k, v)
    override fun putLong(k: String, v: Long) = put(k, v)
    override fun putFloat(k: String, v: Float) = put(k, v)
    override fun putBoolean(k: String, v: Boolean) = put(k, v)
    override fun remove(k: String) = put(k, null)
    override fun clear() = apply { todo.add { map.clear() } }
    override fun commit(): Boolean { todo.forEach { it() }; todo.clear(); return true }
    override fun apply() { commit() }
  }
}
