package com.unfoldit.vault.reader

import android.app.Service
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Matrix
import android.graphics.RectF
import android.os.Bundle
import android.os.Handler
import android.os.HandlerThread
import android.os.IBinder
import android.os.Message
import android.os.Messenger
import android.os.ParcelFileDescriptor
import org.json.JSONArray
import org.json.JSONObject

/**
 * Draws one page at a time and reads it, in a process with no permissions, no network and no access to the app's files or keys.
 * It gets one open descriptor per request and gives back words, measures or a picture. Nothing is written anywhere.
 */
class ReaderService : Service() {
  companion object { const val OP_COUNT = 1; const val OP_READ = 2; const val OP_DRAW = 3; const val OP_PROBE = 4 }
  private val thread = HandlerThread("reader").apply { start() }
  private val messenger by lazy { Messenger(Handler(thread.looper) { msg -> handle(msg); true }) }

  override fun onBind(intent: Intent?): IBinder = messenger.binder
  override fun onDestroy() { Ocr.close(); thread.quitSafely(); super.onDestroy() }

  private fun handle(msg: Message) {
    val reply = msg.replyTo ?: return
    val data = msg.data.also { it.classLoader = ParcelFileDescriptor::class.java.classLoader }
    val answer = Bundle()
    try {
      if (msg.what == OP_PROBE) answer.putString("json", Probe.run(this, data.getString("marker") ?: "", data.getString("alias") ?: "").toString()) else
      @Suppress("DEPRECATION") data.getParcelable<ParcelFileDescriptor>("fd")!!.use { fd ->
        val pdf = data.getString("kind") == "pdf"
        when (msg.what) {
          OP_COUNT -> answer.putInt("pages", if (pdf) Pages.pdfPages(fd) else { Pages.checkImage(fd); 1 })
          OP_READ -> answer.putString("json", read(fd, pdf, data).toString())
          OP_DRAW -> {
            val drawn = drawn(fd, pdf, data)
            answer.putParcelable("picture", drawn.bitmap)
          }
        }
      }
    } catch (e: Throwable) {
      // Only the kind of failure goes back, so a page's content cannot travel in an error.
      answer.clear(); answer.putString("why", when (e) { is Refused -> e.why; is SecurityException -> "password"; is OutOfMemoryError -> "too-large"; else -> "damaged" })
    }
    try { reply.send(Message.obtain(null, msg.what).apply { this.data = answer }) } catch (_: Exception) {}
  }

  /** The page after its turn and crop. `back` takes a place on it to the whole upright page, both 0 to 1. */
  private class Drawn(val bitmap: Bitmap, val back: Matrix?)

  private fun drawn(fd: ParcelFileDescriptor, pdf: Boolean, data: Bundle): Drawn {
    var b = (if (pdf) Pages.renderPdf(fd, data.getInt("page", 1) - 1) else Pages.decodeImage(fd)).bitmap
    val turn = data.getInt("turn", 0)
    if (turn != 0) b = Bitmap.createBitmap(b, 0, 0, b.width, b.height, Matrix().apply { postRotate(turn.toFloat()) }, true).also { if (it !== b) b.recycle() }
    val c = data.getFloatArray("corners") ?: return Drawn(b, null)
    // Corners: top left, top right, bottom right, bottom left, as parts of the upright page.
    val src = FloatArray(8) { c[it] * (if (it % 2 == 0) b.width else b.height) }
    fun far(i: Int, j: Int) = kotlin.math.hypot(src[i * 2] - src[j * 2], src[i * 2 + 1] - src[j * 2 + 1])
    val w0 = maxOf(far(0, 1), far(3, 2), 50f); val h0 = maxOf(far(0, 3), far(1, 2), 50f)
    val s = minOf(1f, Limits.WIDTH / w0, Limits.HEIGHT / h0); val w = (w0 * s).toInt(); val h = (h0 * s).toInt()
    val dst = floatArrayOf(0f, 0f, w.toFloat(), 0f, w.toFloat(), h.toFloat(), 0f, h.toFloat())
    val m = Matrix(); if (!m.setPolyToPoly(src, 0, dst, 0, 4)) return Drawn(b, null)
    val out = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888); out.eraseColor(android.graphics.Color.WHITE)
    android.graphics.Canvas(out).drawBitmap(b, m, android.graphics.Paint(android.graphics.Paint.FILTER_BITMAP_FLAG))
    val back = Matrix(); m.invert(back)
    back.preScale(w.toFloat(), h.toFloat()); back.postScale(1f / b.width, 1f / b.height)
    b.recycle()
    return Drawn(out, back)
  }

  private fun read(fd: ParcelFileDescriptor, pdf: Boolean, data: Bundle): JSONObject {
    val drawn = drawn(fd, pdf, data); val b = drawn.bitmap
    try {
      val out = JSONObject().put("width", b.width).put("height", b.height)
      val heights = ArrayList<Double>()
      for (e in listOf("latin", "devanagari")) {
        val r = try { Ocr.read(this, b, e) } catch (x: Throwable) { android.util.Log.w("UnfoldItReader", "engine $e: ${x.javaClass.name}"); JSONObject().put("state", "failed") }
        val lines = r.optJSONArray("lines")
        if (lines != null) for (i in 0 until lines.length()) {
          val l = lines.getJSONObject(i); val ws = l.getJSONArray("words")
          for (j in 0 until ws.length()) { val word = ws.getJSONObject(j); if (e == "latin" || heights.isEmpty()) heights.add(word.getJSONArray("box").getDouble(3) * b.height); place(word, drawn.back) }
          place(l, drawn.back)
        }
        out.put(e, r)
      }
      heights.sort()
      out.put("measures", Pages.measures(b).put("textHeight", if (heights.isEmpty()) JSONObject.NULL else Math.round(heights[heights.size / 2] * 10) / 10.0))
      // The hidden text of a turned or cropped page has other places, so it is compared as whole words only.
      val hidden = if (!pdf) JSONObject().put("state", "none") else try { Pages.hiddenText(fd, data.getInt("page", 1) - 1) } catch (_: Throwable) { JSONObject().put("state", "not-available") }
      if (hidden.optString("state") == "found") { hidden.remove("stats"); if (data.getInt("turn", 0) != 0) hidden.put("spans", JSONObject.NULL) }
      return out.put("hidden", hidden)
    } finally { b.recycle() }
  }

  private fun place(o: JSONObject, back: Matrix?) {
    if (back == null) return
    val a = o.getJSONArray("box"); val x = a.getDouble(0).toFloat(); val y = a.getDouble(1).toFloat()
    val r = RectF(x, y, x + a.getDouble(2).toFloat(), y + a.getDouble(3).toFloat()); back.mapRect(r)
    fun f(v: Float) = Math.round(v.coerceIn(0f, 1f) * 1e5) / 1e5
    o.put("box", JSONArray(listOf(f(r.left), f(r.top), f(r.width()), f(r.height()))))
  }
}
