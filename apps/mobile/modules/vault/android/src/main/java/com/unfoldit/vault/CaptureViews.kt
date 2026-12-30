package com.unfoldit.vault

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RectF
import androidx.camera.core.Camera
import androidx.camera.core.CameraSelector
import androidx.camera.core.ImageAnalysis
import androidx.camera.core.ImageCapture
import androidx.camera.core.ImageCaptureException
import androidx.camera.core.ImageProxy
import androidx.camera.core.Preview
import androidx.camera.lifecycle.ProcessCameraProvider
import androidx.camera.view.PreviewView
import androidx.lifecycle.LifecycleOwner
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.Promise
import expo.modules.kotlin.viewevent.EventDispatcher
import expo.modules.kotlin.views.ExpoView
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.util.concurrent.Executors
import kotlin.math.abs

/** A private page, drawn here and never given to JavaScript. It fills the width; `onDrawn` tells the shape. */
internal class SealedPageView(context: Context, app: AppContext) : ExpoView(context, app) {
  private val onDrawn by EventDispatcher<Map<String, Any>>()
  private val onFailed by EventDispatcher<Map<String, Any>>()
  private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main)
  private var work: Job? = null
  private var shown = ""
  private var bitmap: Bitmap? = null
  private val soft = Paint(Paint.FILTER_BITMAP_FLAG)
  private val fill = Paint().apply { color = Color.argb(70, 0xF2, 0xB1, 0x34) }
  private val edge = Paint().apply { color = Color.rgb(0x8F, 0x4A, 0x0E); style = Paint.Style.STROKE; strokeWidth = 4f }
  var fileId = ""; var page = 1; var turn = 0; var corners: List<Double>? = null; var marks: List<List<Double>> = emptyList()
  init { setWillNotDraw(false) }

  fun show() {
    invalidate()
    val want = "$fileId/$page/$turn/$corners"; if (want == shown || fileId.isEmpty()) return
    shown = want; work?.cancel()
    val id = fileId; val p = page; val t = turn; val c = corners?.takeIf { it.size == 8 }?.let { l -> FloatArray(8) { l[it].toFloat() } }
    work = scope.launch {
      try {
        val b = withContext(Dispatchers.IO) { Papers.draw(context, id, p, t, c) }
        bitmap = b; invalidate(); onDrawn(mapOf("width" to b.width, "height" to b.height))
      } catch (e: kotlinx.coroutines.CancellationException) { throw e } catch (e: Exception) { shown = ""; onFailed(mapOf("why" to "unreadable")) }
    }
  }
  fun end() { scope.cancel(); bitmap = null }

  override fun onDraw(canvas: Canvas) {
    super.onDraw(canvas)
    val b = bitmap ?: return; val w = width.toFloat(); val h = w * b.height / b.width
    canvas.drawBitmap(b, null, RectF(0f, 0f, w, h), soft)
    if (corners != null) return // places are given on the whole page
    for (m in marks) if (m.size == 4) { val r = RectF((m[0] * w).toFloat() - 6, (m[1] * h).toFloat() - 6, ((m[0] + m[2]) * w).toFloat() + 6, ((m[1] + m[3]) * h).toFloat() + 6); canvas.drawRect(r, fill); canvas.drawRect(r, edge) }
  }
}

/** The camera inside the app. The picture goes from memory straight into the encrypted waiting place: no gallery, no plain file. */
internal class CameraPaneView(context: Context, app: AppContext) : ExpoView(context, app) {
  private val onHint by EventDispatcher<Map<String, Any>>()
  private val preview = PreviewView(context).apply { implementationMode = PreviewView.ImplementationMode.COMPATIBLE }
  private val worker = Executors.newSingleThreadExecutor()
  private var provider: ProcessCameraProvider? = null
  private var camera: Camera? = null
  private var capture: ImageCapture? = null
  private var light = false
  private var hint = ""
  private var before: IntArray? = null
  private var ended = false
  /** React Native does not lay out views that are added later, as the camera picture is. Without this it never gets a size, and no photo is ever taken. */
  override val shouldUseAndroidLayout = true

  init { addView(preview, LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT)) }
  override fun onLayout(changed: Boolean, l: Int, t: Int, r: Int, b: Int) {
    super.onLayout(changed, l, t, r, b)
    preview.measure(MeasureSpec.makeMeasureSpec(r - l, MeasureSpec.EXACTLY), MeasureSpec.makeMeasureSpec(b - t, MeasureSpec.EXACTLY)); preview.layout(0, 0, r - l, b - t)
  }

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    val owner = appContext.currentActivity as? LifecycleOwner ?: return
    val asked = ProcessCameraProvider.getInstance(context)
    asked.addListener({
      if (ended) return@addListener
      try {
        val p = asked.get(); provider = p
        val shown = Preview.Builder().build().also { it.surfaceProvider = preview.surfaceProvider }
        val shot = ImageCapture.Builder().setCaptureMode(ImageCapture.CAPTURE_MODE_MAXIMIZE_QUALITY).setJpegQuality(92).build()
        val look = ImageAnalysis.Builder().setBackpressureStrategy(ImageAnalysis.STRATEGY_KEEP_ONLY_LATEST).build().also { it.setAnalyzer(worker) { i -> i.use(::judge) } }
        p.unbindAll(); camera = p.bindToLifecycle(owner, CameraSelector.DEFAULT_BACK_CAMERA, shown, shot, look); capture = shot; torch(light)
      } catch (_: Exception) {}
    }, context.mainExecutor)
  }

  /** Looks at a coarse grid of brightness, a few times a second. */
  private fun judge(i: ImageProxy) {
    val y = i.planes[0]; val g = IntArray(400)
    for (r in 0 until 20) for (c in 0 until 20) g[r * 20 + c] = y.buffer.get((r * i.height / 20) * y.rowStride + (c * i.width / 20) * y.pixelStride).toInt() and 0xff
    val mean = g.average(); val old = before; before = g
    val moved = old?.indices?.sumOf { abs(old[it] - g[it]) }?.div(400.0) ?: 99.0
    val now = when { mean < 60 -> "more-light"; g.count { it > 252 } > 40 -> "glare"; moved > 9 -> "hold-still"; else -> "ready" }
    if (now != hint) { hint = now; post { onHint(mapOf("hint" to now)) } }
    Thread.sleep(150)
  }

  fun torch(on: Boolean) { light = on; camera?.cameraControl?.enableTorch(on) }

  fun take(promise: Promise) {
    val shot = capture ?: return promise.resolve(null)
    shot.takePicture(worker, object : ImageCapture.OnImageCapturedCallback() {
      override fun onCaptureSuccess(image: ImageProxy) {
        val id = try { image.use { val b = it.planes[0].buffer; Waiting.add(context, ByteArray(b.remaining()).also(b::get), "image", "image/jpeg") } } catch (_: Exception) { null }
        promise.resolve(id?.let { mapOf("picked" to it) })
      }
      override fun onError(e: ImageCaptureException) = promise.resolve(null)
    })
  }

  fun end() { ended = true; provider?.unbindAll(); worker.shutdown() }
}
