package com.unfoldit.proof

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Color
import android.graphics.pdf.PdfRenderer
import android.os.ParcelFileDescriptor
import android.net.Uri
import java.io.File

internal object PageRenderer {
  /** Draws one page and reduces each region to a small grid of brightness values. */
  fun render(c: Context, asset: String, page: Int, width: Int, regions: List<Map<String, Any>>): Map<String, Any> {
    val pdf = File(c.cacheDir, "phase0-$asset")
    c.assets.open(asset).use { input -> pdf.outputStream().use { input.copyTo(it) } }
    val hash = pdf.inputStream().use { sha256(it) }
    ParcelFileDescriptor.open(pdf, ParcelFileDescriptor.MODE_READ_ONLY).use { fd ->
      PdfRenderer(fd).use { renderer ->
        renderer.openPage(page - 1).use { p ->
          val height = width * p.height / p.width
          val bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
          bitmap.eraseColor(Color.WHITE)
          p.render(bitmap, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)
          val grids = regions.associate { r -> r["name"] as String to grid(bitmap, r) }
          val png = File(c.cacheDir, "phase0-page-$hash.png")
          png.outputStream().use { bitmap.compress(Bitmap.CompressFormat.PNG, 100, it) }
          bitmap.recycle()
          return mapOf("sha256" to hash, "page" to page, "uri" to Uri.fromFile(png).toString(), "width" to width, "height" to height, "grids" to grids)
        }
      }
    }
  }

  private fun grid(b: Bitmap, r: Map<String, Any>): List<Double> {
    fun num(key: String) = (r[key] as Number).toDouble()
    val cols = num("cols").toInt()
    val rows = num("rows").toInt()
    val x0 = num("x") * b.width
    val y0 = num("y") * b.height
    val cw = num("w") * b.width / cols
    val ch = num("h") * b.height / rows
    return (0 until rows).flatMap { row ->
      (0 until cols).map { col ->
        var sum = 0.0
        var n = 0
        val xEnd = (x0 + (col + 1) * cw).toInt().coerceAtMost(b.width)
        val yEnd = (y0 + (row + 1) * ch).toInt().coerceAtMost(b.height)
        for (y in (y0 + row * ch).toInt() until yEnd) for (x in (x0 + col * cw).toInt() until xEnd) {
          val p = b.getPixel(x, y)
          sum += 0.299 * Color.red(p) + 0.587 * Color.green(p) + 0.114 * Color.blue(p)
          n++
        }
        if (n == 0) 255.0 else sum / n
      }
    }
  }
}
