package com.unfoldit.vault

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.pdf.PdfRenderer
import android.os.ParcelFileDescriptor
import android.util.Base64
import java.io.ByteArrayOutputStream
import java.io.File

/** Draws one page of a public notice that comes with the app. */
internal object PageView {
  @Synchronized
  fun render(c: Context, asset: String, page: Int, width: Int, covers: List<List<Double>>): Map<String, Any> {
    require(width in 200..2000)
    val pdf = File.createTempFile("page", ".pdf", c.cacheDir)
    try {
      c.assets.open(asset).use { input -> pdf.outputStream().use { input.copyTo(it) } }
      ParcelFileDescriptor.open(pdf, ParcelFileDescriptor.MODE_READ_ONLY).use { fd ->
        PdfRenderer(fd).use { renderer ->
          renderer.openPage(page - 1).use { p ->
            val height = width * p.height / p.width
            val bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
            bitmap.eraseColor(Color.WHITE)
            p.render(bitmap, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)
            val paint = Paint().apply { color = Color.rgb(0x8F, 0x4A, 0x0E) }
            for ((x, y, w, h) in covers) Canvas(bitmap).drawRect((x * width).toFloat(), (y * height).toFloat(), ((x + w) * width).toFloat(), ((y + h) * height).toFloat(), paint)
            val out = ByteArrayOutputStream()
            bitmap.compress(Bitmap.CompressFormat.JPEG, 85, out)
            bitmap.recycle()
            return mapOf("data" to "data:image/jpeg;base64," + Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP), "width" to width, "height" to height)
          }
        }
      }
    } finally { pdf.delete() }
  }
}
