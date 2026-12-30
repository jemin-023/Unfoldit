package com.unfoldit.vault.reader

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Color
import android.graphics.Matrix
import android.graphics.RectF
import android.graphics.pdf.PdfRenderer
import android.os.Build
import android.os.ParcelFileDescriptor
import android.system.Os
import android.system.OsConstants
import androidx.exifinterface.media.ExifInterface
import org.json.JSONArray
import org.json.JSONObject
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sqrt

/** The limits of section 4 of the plan. Provisional, until measured. */
internal object Limits {
  const val WIDTH = 2000
  const val HEIGHT = 3000
  const val PIXELS = 6_000_000L
  const val HEADER_PIXELS = 100_000_000L
  const val WORDS = 5000
  const val OUTPUT_BYTES = 256 * 1024
}

/** Said when a page is refused before any pixels are made. */
internal class Refused(val why: String) : Exception(why)

/** One decoded page. The bitmap belongs to the caller, who recycles it before the next page opens. */
internal class Rendered(val bitmap: Bitmap, val sourceWidth: Int, val sourceHeight: Int)

internal object Pages {
  /** The size a page of this shape is drawn at: 2,000 wide, and shrunk until it also fits 3,000 high and 6 million pixels. */
  fun fit(width: Int, height: Int): Pair<Int, Int> {
    val w = Limits.WIDTH.toDouble()
    val h = w * height / width
    val s = minOf(1.0, Limits.HEIGHT / h, sqrt(Limits.PIXELS / (w * h)))
    return max(1, floor(w * s).toInt()) to max(1, floor(h * s).toInt())
  }

  fun pdfPages(fd: ParcelFileDescriptor): Int = PdfRenderer(fd).use { it.pageCount }

  /** Draws one page on white. Throws if the descriptor is not a PDF. */
  fun renderPdf(fd: ParcelFileDescriptor, index: Int): Rendered {
    PdfRenderer(fd).use { r ->
      r.openPage(index).use { p ->
        val (w, h) = fit(p.width, p.height)
        val bitmap = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        bitmap.eraseColor(Color.WHITE)
        p.render(bitmap, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)
        return Rendered(bitmap, p.width, p.height)
      }
    }
  }

  /** The text layer of a PDF page, with places as parts of the page (0 to 1), or a state saying why not. */
  fun hiddenText(fd: ParcelFileDescriptor, index: Int): JSONObject {
    if (Build.VERSION.SDK_INT < 35) return JSONObject().put("state", "not-available")
    PdfRenderer(fd).use { r ->
      r.openPage(index).use { p ->
        val items = p.textContents
        if (items.isEmpty() || items.all { it.text.isBlank() }) return JSONObject().put("state", "none")
        val spans = JSONArray(); var withBounds = 0; var boundsTotal = 0
        val all = StringBuilder()
        for (t in items) {
          all.append(t.text).append('\n')
          val b = t.bounds
          if (b.isNotEmpty()) withBounds++
          boundsTotal += b.size
          val u = RectF(b.firstOrNull() ?: RectF()); for (x in b) u.union(x)
          spans.put(JSONObject().put("text", t.text).put("box", box(u.left, u.top, u.width(), u.height(), p.width, p.height)))
        }
        return JSONObject().put("state", "found").put("text", all.toString().trimEnd()).put("spans", if (withBounds == 0) JSONObject.NULL else spans)
          .put("stats", JSONObject().put("items", items.size).put("itemsWithBounds", withBounds).put("boundsTotal", boundsTotal).put("pageWidth", p.width).put("pageHeight", p.height))
      }
    }
  }

  private fun box(x: Float, y: Float, w: Float, h: Float, pw: Int, ph: Int) =
    JSONArray(listOf(x / pw, y / ph, w / pw, h / ph).map { (it.coerceIn(0f, 1f) * 1e5).toInt() / 1e5 })

  /** Refuses what is not a picture, or too big a one, from its header alone. */
  fun checkImage(fd: ParcelFileDescriptor) {
    Os.lseek(fd.fileDescriptor, 0, OsConstants.SEEK_SET)
    val o = BitmapFactory.Options().apply { inJustDecodeBounds = true }; BitmapFactory.decodeFileDescriptor(fd.fileDescriptor, null, o)
    if (o.outWidth <= 0 || o.outHeight <= 0) throw Refused("damaged")
    if (o.outWidth.toLong() * o.outHeight > Limits.HEADER_PIXELS) throw Refused("too-large")
  }

  /** Reads the header first. Over 100 million pixels is refused. Anything larger than a page is decoded small, never decoded full. */
  fun decodeImage(fd: ParcelFileDescriptor): Rendered {
    fun rewind() = Os.lseek(fd.fileDescriptor, 0, OsConstants.SEEK_SET)
    rewind()
    val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
    BitmapFactory.decodeFileDescriptor(fd.fileDescriptor, null, bounds)
    val w0 = bounds.outWidth; val h0 = bounds.outHeight
    if (w0 <= 0 || h0 <= 0) throw Refused("damaged")
    if (w0.toLong() * h0 > Limits.HEADER_PIXELS) throw Refused("too-large")
    rewind()
    val orientation = try { ExifInterface(fd.fileDescriptor).getAttributeInt(ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_NORMAL) } catch (e: Exception) { ExifInterface.ORIENTATION_NORMAL }
    // A turned photo has its width and height swapped once it is upright, so the limits are checked on the upright shape.
    val turned = orientation in intArrayOf(ExifInterface.ORIENTATION_ROTATE_90, ExifInterface.ORIENTATION_ROTATE_270, ExifInterface.ORIENTATION_TRANSPOSE, ExifInterface.ORIENTATION_TRANSVERSE)
    var sample = 1
    while (true) {
      val w = w0 / sample; val h = h0 / sample
      val (uw, uh) = if (turned) h to w else w to h
      if (uw <= Limits.WIDTH && uh <= Limits.HEIGHT && uw.toLong() * uh <= Limits.PIXELS) break
      sample *= 2
    }
    rewind()
    val opts = BitmapFactory.Options().apply { inSampleSize = sample; inPreferredConfig = Bitmap.Config.ARGB_8888 }
    val raw = BitmapFactory.decodeFileDescriptor(fd.fileDescriptor, null, opts) ?: throw Refused("damaged")
    val m = upright(orientation) ?: return Rendered(raw, w0, h0)
    val turnedBitmap = Bitmap.createBitmap(raw, 0, 0, raw.width, raw.height, m, true)
    if (turnedBitmap !== raw) raw.recycle()
    return Rendered(turnedBitmap, w0, h0)
  }

  /** The turn and flip that make a photo upright, from its orientation tag. Null when it already is. */
  fun upright(o: Int): Matrix? = Matrix().apply {
    when (o) {
      ExifInterface.ORIENTATION_FLIP_HORIZONTAL -> postScale(-1f, 1f)
      ExifInterface.ORIENTATION_ROTATE_180 -> postRotate(180f)
      ExifInterface.ORIENTATION_FLIP_VERTICAL -> postScale(1f, -1f)
      ExifInterface.ORIENTATION_TRANSPOSE -> { postRotate(90f); postScale(-1f, 1f) }
      ExifInterface.ORIENTATION_ROTATE_90 -> postRotate(90f)
      ExifInterface.ORIENTATION_TRANSVERSE -> { postRotate(270f); postScale(-1f, 1f) }
      ExifInterface.ORIENTATION_ROTATE_270 -> postRotate(270f)
      else -> return null
    }
  }

  /**
   * Page measures, from the grey values of the drawn page (luma = 0.299 R + 0.587 G + 0.114 B, 0 to 255), on the scales that PAGE_LIMITS in quality.ts expects:
   * sharpness = variance of the 4-neighbour Laplacian divided by 150, at most 1. glare = share of tiles that are blown out while the paper around them is not,
   * so a white scan has none. dark = 1 - paper / 255 beyond a normally lit photo, where paper is the 95th percentile of luma. light (per tile) = mean luma as a part of the paper's;
   * ink (per tile) = share of pixels darker than 0.6 x paper. Tiles are 20 columns by 28 rows. Row by row, so there is no second copy of the page.
   */
  fun measures(b: Bitmap): JSONObject {
    val w = b.width; val h = b.height; val cols = 20; val rows = 28
    val hist = IntArray(256)
    val prev = IntArray(w); val cur = IntArray(w); val next = IntArray(w)
    val px = IntArray(w)
    var lapSum = 0.0; var lapSq = 0.0; var lapN = 0L
    fun luma(y: Int, into: IntArray) {
      b.getPixels(px, 0, w, 0, y, w, 1)
      for (x in 0 until w) { val c = px[x]; into[x] = (0.299 * Color.red(c) + 0.587 * Color.green(c) + 0.114 * Color.blue(c)).toInt().coerceIn(0, 255) }
    }
    var a = prev; var m = cur; var n = next
    luma(0, m); System.arraycopy(m, 0, a, 0, w)
    for (y in 0 until h) {
      if (y + 1 < h) luma(y + 1, n) else System.arraycopy(m, 0, n, 0, w)
      for (x in 0 until w) {
        hist[m[x]]++
        val l = m[x]; val left = if (x > 0) m[x - 1] else l; val right = if (x + 1 < w) m[x + 1] else l
        val lap = (a[x] + n[x] + left + right - 4 * l).toDouble()
        lapSum += lap; lapSq += lap * lap; lapN++
      }
      val t = a; a = m; m = n; n = t
    }
    val total = w.toLong() * h
    var acc = 0L; var paper = 255
    for (v in 0..255) { acc += hist[v]; if (acc >= total * 0.95) { paper = v; break } }
    val inkLimit = 0.6 * paper
    val light = DoubleArray(cols * rows); val ink = DoubleArray(cols * rows); val count = IntArray(cols * rows)
    val row = IntArray(w)
    for (y in 0 until h) {
      luma(y, row)
      val ty = min(rows - 1, y * rows / h)
      for (x in 0 until w) { val i = ty * cols + min(cols - 1, x * cols / w); light[i] += row[x] / paper.toDouble().coerceAtLeast(1.0); if (row[x] < inkLimit) ink[i] += 1.0; count[i]++ }
    }
    for (i in light.indices) { if (count[i] > 0) { light[i] /= count[i]; ink[i] /= count[i] } }
    val mean = lapSum / lapN
    val usual = light.sorted()[light.size / 2] * paper / 255; val glareShare = if (usual > 0.93) 0.0 else light.count { it * paper / 255 > 0.985 }.toDouble() / light.size
    val r3 = { d: Double -> Math.round(d * 1000) / 1000.0 }
    return JSONObject().put("sharpness", r3(minOf(1.0, (lapSq / lapN - mean * mean) / 150))).put("glare", r3(glareShare)).put("dark", r3(maxOf(0.0, 0.75 - paper / 255.0)))
      .put("textHeight", JSONObject.NULL)
      .put("tiles", JSONObject().put("columns", cols).put("rows", rows).put("light", JSONArray(light.map { r3(minOf(1.0, it)) })).put("ink", JSONArray(ink.map(r3))))
  }
}
