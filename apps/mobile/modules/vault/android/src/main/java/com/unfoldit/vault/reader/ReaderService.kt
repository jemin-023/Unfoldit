package com.unfoldit.vault.reader

import android.app.Service
import android.content.Intent
import android.graphics.Bitmap
import android.os.Bundle
import android.os.Debug
import android.os.Handler
import android.os.Looper
import android.os.HandlerThread
import android.os.IBinder
import android.os.Message
import android.os.Messenger
import android.os.ParcelFileDescriptor
import android.os.SystemClock
import org.json.JSONArray
import org.json.JSONObject
import java.util.concurrent.atomic.AtomicBoolean

/**
 * Draws one page at a time and reads it, in a process with no permissions, no network and no access to the app's files or keys.
 * It gets one open descriptor per request and gives back words and measures as text. Nothing is written anywhere.
 */
class ReaderService : Service() {
  companion object {
    const val OP_PROBE = 1; const val OP_READ = 2; const val OP_COUNT = 3; const val OP_INIT = 4
  }
  private val thread = HandlerThread("reader").apply { start() }
  private val messenger by lazy { Messenger(Handler(thread.looper) { msg -> handle(msg); true }) }

  override fun onBind(intent: Intent?): IBinder = messenger.binder
  override fun onDestroy() { Ocr.close(); thread.quitSafely(); super.onDestroy() }

  private fun handle(msg: Message) {
    val reply = msg.replyTo ?: return
    // A request that takes too long is answered as a timeout, with where each thread is stuck, so a hang is never silent.
    val answered = AtomicBoolean(false)
    fun send(out: JSONObject) { if (answered.compareAndSet(false, true)) reply.send(Message.obtain(null, msg.what).apply { this.data = Bundle().apply { putString("json", out.toString()) } }) }
    val watchdog = Runnable {
      val stacks = JSONArray()
      for ((t, st) in Thread.getAllStackTraces()) stacks.put(JSONObject().put("thread", t.name).put("top", st.take(14).joinToString(" < ") { "${it.className.substringAfterLast('.')}.${it.methodName}:${it.lineNumber}" }))
      send(JSONObject().put("error", JSONObject().put("kind", "timeout").put("stacks", stacks)))
    }
    val timer = Handler(Looper.getMainLooper()); timer.postDelayed(watchdog, 45_000)
    val data = msg.data.also { it.classLoader = ParcelFileDescriptor::class.java.classLoader }
    val out = try {
      when (msg.what) {
        OP_PROBE -> Probe.run(this, data.getString("marker") ?: "", data.getString("alias") ?: "")
        OP_COUNT -> data.getParcelable<ParcelFileDescriptor>("fd")!!.use { JSONObject().put("pages", Pages.pdfPages(it)) }
        OP_READ -> read(data)
        OP_INIT -> { Ocr.start(this); JSONObject().put("started", true) }
        else -> JSONObject().put("error", JSONObject().put("kind", "unknown-op"))
      }
    } catch (e: Throwable) {
      // Only the kind of failure goes back, so a page's content cannot travel in an error. (The trial also keeps the first words of the message.)
      JSONObject().put("error", JSONObject().put("kind", e.javaClass.name).put("message", e.message?.take(200)).put("stack", e.stackTraceToString().take(1500)))
    }
    timer.removeCallbacks(watchdog)
    out.put("reader", JSONObject().put("pssKb", Debug.MemoryInfo().also { Debug.getMemoryInfo(it) }.totalPss))
    send(out)
  }

  private fun read(data: Bundle): JSONObject {
    val fd = data.getParcelable<ParcelFileDescriptor>("fd")!!
    val kind = data.getString("kind") ?: "pdf"
    val page = data.getInt("page", 0)
    val engines = (data.getString("engines") ?: "latin,devanagari").split(',').filter { it.isNotBlank() }
    val t = JSONObject(); var t0 = SystemClock.elapsedRealtime()
    fun lap(name: String) { val n = SystemClock.elapsedRealtime(); t.put(name, n - t0); t0 = n }
    val out = JSONObject()
    fd.use {
      val rendered = try { if (kind == "pdf") Pages.renderPdf(fd, page) else Pages.decodeImage(fd) } catch (e: Refused) { return out.put("refused", e.why) }
      lap("draw")
      val bitmap: Bitmap = rendered.bitmap
      try {
        out.put("width", bitmap.width).put("height", bitmap.height).put("sourceWidth", rendered.sourceWidth).put("sourceHeight", rendered.sourceHeight)
        out.put("bitmapBytes", bitmap.allocationByteCount)
        out.put("pssAfterDrawKb", Debug.MemoryInfo().also { Debug.getMemoryInfo(it) }.totalPss)
        for (e in listOf("latin", "devanagari")) {
          if (e !in engines) { out.put(e, JSONObject().put("state", "failed").put("why", "not-asked")); continue }
          out.put(e, try { Ocr.read(this, bitmap, e) } catch (x: Throwable) { JSONObject().put("state", "failed").put("kind", x.javaClass.name).put("message", x.message?.take(200)) })
          lap(e)
        }
        val measures = Pages.measures(bitmap); lap("measures")
        measures.put("textHeight", medianWordHeight(out, bitmap.height))
        out.put("measures", measures)
      } finally { bitmap.recycle() }
      if (kind == "pdf" && data.getBoolean("hidden", false)) {
        out.put("hidden", try { Pages.hiddenText(fd, page) } catch (x: Throwable) { JSONObject().put("state", "failed").put("kind", x.javaClass.name).put("message", x.message?.take(200)) }); lap("hidden")
      }
    }
    return out.put("ms", t)
  }

  /** Median height of a word box in pixels, from the Latin reading, or the Devanagari one when that has no words. */
  private fun medianWordHeight(out: JSONObject, pageHeight: Int): Any {
    for (e in listOf("latin", "devanagari")) {
      val lines = out.optJSONObject(e)?.optJSONArray("lines") ?: continue
      val hs = ArrayList<Double>()
      for (i in 0 until lines.length()) { val ws: JSONArray = lines.getJSONObject(i).getJSONArray("words"); for (j in 0 until ws.length()) hs.add(ws.getJSONObject(j).getJSONArray("box").getDouble(3) * pageHeight) }
      if (hs.isNotEmpty()) { hs.sort(); return Math.round(hs[hs.size / 2] * 10) / 10.0 }
    }
    return JSONObject.NULL
  }
}
