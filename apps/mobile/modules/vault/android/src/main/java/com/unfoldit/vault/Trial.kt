package com.unfoldit.vault

import android.app.Activity
import android.content.Context
import android.content.pm.PackageManager
import android.graphics.BitmapFactory
import android.os.Build
import android.os.Debug
import android.os.Handler
import android.os.Looper
import android.os.ParcelFileDescriptor
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Log
import androidx.camera.core.CameraSelector
import androidx.camera.core.ImageCapture
import androidx.camera.core.ImageCaptureException
import androidx.camera.core.ImageProxy
import androidx.camera.lifecycle.ProcessCameraProvider
import androidx.lifecycle.LifecycleOwner
import com.unfoldit.vault.reader.Pages
import com.unfoldit.vault.reader.Probe
import com.unfoldit.vault.reader.ReaderClient
import com.unfoldit.vault.reader.ReaderService
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeout
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.security.KeyStore
import java.util.UUID
import javax.crypto.KeyGenerator
import kotlin.coroutines.resume
import kotlin.coroutines.resumeWithException

/**
 * The reading trial of Phase 5 Task 1, in the self-test app only, with public and made-up pages only.
 * Results go back to the screen as JSON text and into the log under one tag. This file is trial code and is removed or reduced once the real reader is built.
 */
internal class Trial(private val context: Context, private val activity: () -> Activity?) {
  companion object { const val TAG = "UnfoldItTrial"; private val client = arrayOfNulls<ReaderClient>(1) }
  private fun reader(): ReaderClient = client[0] ?: ReaderClient(context).also { client[0] = it }
  private fun closeReader() { client[0]?.close(); client[0] = null }

  private fun mainPss() = Debug.MemoryInfo().also { Debug.getMemoryInfo(it) }.totalPss
  private fun log(s: String) = s.chunked(3000).forEachIndexed { i, part -> Log.w(TAG, if (s.length > 3000) "[${i}] $part" else part) }

  suspend fun run(op: String, arg: String): String = withContext(Dispatchers.Default) {
    val a = if (arg.isBlank()) JSONObject() else JSONObject(arg)
    val r = withTimeout(20 * 60_000L) {
      when (op) {
        "probe" -> probe()
        "read" -> read(a)
        "notice" -> notice(a)
        "runs" -> runs(a.optInt("n", 20))
        "fail" -> fail()
        "pdf25" -> pdf25()
        "memory" -> memory()
        "camera" -> camera()
        "init" -> reader().call(ReaderService.OP_INIT)
        "tree" -> JSONObject().put("files", JSONObject(TrialFiles.tree(context).toSortedMap()))
        "close" -> { closeReader(); JSONObject().put("closed", true) }
        else -> throw IllegalArgumentException("unknown trial op")
      }
    }
    val text = r.toString()
    // Some phones show no log lines of an app like this one, so the answer is also written where the PC can fetch it: /sdcard/Android/data/<app>/files/trial/<op>.json
    val name = op + (a.optString("asset").takeIf { it.isNotEmpty() }?.let { "-" + it.substringBeforeLast('.') } ?: "")
    File(context.getExternalFilesDir(null), "trial").also { it.mkdirs() }.resolve("$name.json").writeText(text)
    if (a.optBoolean("log", false)) { Log.w(TAG, "BEGIN $op"); log(text); Log.w(TAG, "END $op") }
    text
  }

  /** The controls run here (must succeed) and in the reader (must fail). */
  private suspend fun probe(): JSONObject {
    val marker = File(context.filesDir, "probe-marker.txt").also { it.writeText("made-up marker") }
    val alias = "unfoldit.probe.${UUID.randomUUID()}"
    val ks = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
    KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore").apply {
      init(KeyGenParameterSpec.Builder(alias, KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT).setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).build())
    }.generateKey()
    try {
      val main = Probe.run(context, marker.path, alias)
      val rd = reader().call(ReaderService.OP_PROBE) { putString("marker", marker.path); putString("alias", alias) }
      return JSONObject().put("main", main).put("reader", rd)
    } finally { marker.delete(); ks.deleteEntry(alias) }
  }

  private fun asset(name: String): ByteArray = context.assets.open(name).use { it.readBytes() }

  /** One page of a made-up or public file, through the reader. Returns the reader's answer shaped as a RawPage. */
  private suspend fun readBytes(bytes: ByteArray, kind: String, page: Int, engines: String, hidden: Boolean, id: String): JSONObject {
    val fd = TrialFiles.memfd(bytes)
    try { return rawPage(reader().call(ReaderService.OP_READ, fd) { putString("kind", kind); putInt("page", page); putString("engines", engines); putBoolean("hidden", hidden) }, id) } finally { fd.close() }
  }

  private fun rawPage(r: JSONObject, id: String): JSONObject {
    if (r.has("error") || r.has("refused")) return r
    return JSONObject().put("pageId", id).put("reading", 1).put("transform", JSONObject().put("turn", 0).put("corners", JSONObject.NULL))
      .put("width", r.getInt("width")).put("height", r.getInt("height")).put("latin", r.get("latin")).put("devanagari", r.get("devanagari"))
      .put("hidden", r.opt("hidden") ?: JSONObject().put("state", "none")).put("measures", r.get("measures"))
      .put("trial", JSONObject().put("ms", r.get("ms")).put("reader", r.get("reader")).put("bitmapBytes", r.get("bitmapBytes")).put("sourceWidth", r.get("sourceWidth")).put("sourceHeight", r.get("sourceHeight")))
  }

  private suspend fun read(a: JSONObject): JSONObject {
    val name = a.getString("asset"); val bytes = asset(name)
    val kind = if (name.endsWith(".pdf")) "pdf" else "image"
    return readBytes(bytes, kind, a.optInt("page", 0), a.optString("engines", "latin,devanagari"), a.optBoolean("hidden", kind == "pdf"), a.optString("id", name))
  }

  /** Every page of one asset, as RawPages. */
  private suspend fun notice(a: JSONObject): JSONObject {
    val name = a.getString("asset"); val bytes = asset(name)
    val kind = if (name.endsWith(".pdf")) "pdf" else "image"
    val count = if (kind == "pdf") TrialFiles.memfd(bytes).use { reader().call(ReaderService.OP_COUNT, it).getInt("pages") } else 1
    val pages = JSONArray(); val stem = name.removeSuffix(".pdf").removeSuffix(".png")
    for (p in 0 until count) pages.put(readBytes(bytes, kind, p, "latin,devanagari", kind == "pdf", "$stem-p${p + 1}"))
    return JSONObject().put("asset", name).put("pages", pages)
  }

  private suspend fun runs(n: Int): JSONObject {
    val bytes = asset("2026-12-15_extension.pdf"); val ms = JSONArray()
    repeat(n) { val t = System.nanoTime(); val p = readBytes(bytes, "pdf", 0, "latin,devanagari", true, "run"); check(!p.has("error")) { p.toString().take(200) }; ms.put((System.nanoTime() - t) / 1_000_000) }
    return JSONObject().put("runs", n).put("ms", ms)
  }

  /** Not a PDF at all: the reader must say it could not read it, and stay alive for the next page. */
  private suspend fun fail(): JSONObject {
    val junk = readBytes(ByteArray(5000) { (it * 31).toByte() }, "pdf", 0, "latin", false, "junk")
    val after = readBytes(asset("2026-12-15_extension.pdf"), "pdf", 0, "latin", false, "after")
    return JSONObject().put("junk", junk).put("afterJunkOk", !after.has("error")).put("afterJunkLatinLines", after.optJSONObject("latin")?.optJSONArray("lines")?.length() ?: -1)
  }

  private suspend fun pdf25(): JSONObject {
    val before = TrialFiles.tree(context)
    val bytes = TrialFiles.pdf(TrialFiles.twelve().take(2), pad = 25 * 1024 * 1024)
    val fd = TrialFiles.memfd(bytes, "pdf25")
    val link = TrialFiles.link(fd)
    val page = try { rawPage(reader().call(ReaderService.OP_READ, fd) { putString("kind", "pdf"); putInt("page", 1); putString("engines", "latin"); putBoolean("hidden", true) }, "pdf25-p2") } finally { fd.close() }
    val after = TrialFiles.tree(context)
    val added = after.filter { (k, v) -> before[k] != v }
    return JSONObject().put("bytes", bytes.size).put("fdLink", link).put("firstLine", page.optJSONObject("latin")?.optJSONArray("lines")?.optJSONObject(0)?.optString("text")).put("hidden", page.optJSONObject("hidden")?.optString("state"))
      .put("error", page.opt("error")).put("newOrChangedFiles", JSONObject(added)).put("bigNewFiles", added.count { it.value > 100_000 })
  }

  /** First opening, twelve ordinary pages, one very tall page, and two huge photos. Marks each step in the log so a PC can sample the memory of both processes. */
  private suspend fun memory(): JSONObject {
    val steps = JSONArray()
    suspend fun step(name: String, work: suspend () -> JSONObject?) {
      Log.w(TAG, "STEP $name begin"); val t = System.nanoTime()
      val extra = try { work() } catch (e: Throwable) { JSONObject().put("exception", e.javaClass.name).put("message", e.message?.take(160)) }
      Log.w(TAG, "STEP $name end")
      steps.put(JSONObject().put("step", name).put("ms", (System.nanoTime() - t) / 1_000_000).put("mainPssKb", mainPss()).put("detail", extra ?: JSONObject()))
    }
    closeReader(); delay(1500)
    val twelve = TrialFiles.pdf(TrialFiles.twelve())
    fun slim(p: JSONObject) = JSONObject().put("readerPssKb", p.optJSONObject("trial")?.optJSONObject("reader")?.optInt("pssKb") ?: p.opt("error")).put("refused", p.opt("refused"))
      .put("width", p.opt("width")).put("height", p.opt("height")).put("bitmapBytes", p.optJSONObject("trial")?.opt("bitmapBytes")).put("ms", p.optJSONObject("trial")?.opt("ms"))
    step("first-page") { slim(readBytes(twelve, "pdf", 0, "latin,devanagari", true, "m1")) }
    for (i in 0 until 12) step("page-${i + 1}") { slim(readBytes(twelve, "pdf", i, "latin,devanagari", true, "m$i")) }
    step("tall-page") { slim(readBytes(TrialFiles.pdf(listOf(listOf("A very tall made-up page.", "The fee is 4,500 rupees.")), pageHeight = 6120), "pdf", 0, "latin,devanagari", true, "tall")) }
    for ((name, w, h) in listOf(Triple("photo-100m", 10000, 10000), Triple("photo-over-100m", 10001, 10000))) {
      val f = File(context.cacheDir, "trial-$name.png")
      step(name) {
        TrialFiles.png(f, w, h)
        val fd = ParcelFileDescriptor.open(f, ParcelFileDescriptor.MODE_READ_ONLY)
        try { slim(rawPage(reader().call(ReaderService.OP_READ, fd) { putString("kind", "image"); putInt("page", 0); putString("engines", "latin,devanagari"); putBoolean("hidden", false) }, name)).put("fileBytes", f.length()) } finally { fd.close(); f.delete() }
      }
    }
    return JSONObject().put("steps", steps)
  }

  /** One picture from CameraX into memory. The picture is measured and thrown away: never saved, shown or logged. */
  private suspend fun camera(): JSONObject {
    if (context.checkSelfPermission(android.Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) return JSONObject().put("state", "permission-missing")
    val owner = activity() as? LifecycleOwner ?: return JSONObject().put("state", "no-activity")
    val before = TrialFiles.tree(context)
    val provider = withContext(Dispatchers.IO) { ProcessCameraProvider.getInstance(context).get() }
    val main = Handler(Looper.getMainLooper())
    val result = JSONObject()
    withContext(Dispatchers.Main) {
      val capture = ImageCapture.Builder().setCaptureMode(ImageCapture.CAPTURE_MODE_MINIMIZE_LATENCY).build()
      provider.unbindAll()
      try {
        provider.bindToLifecycle(owner, CameraSelector.DEFAULT_BACK_CAMERA, capture)
        val image: ImageProxy = suspendCancellableCoroutine { k ->
          capture.takePicture({ main.post(it) }, object : ImageCapture.OnImageCapturedCallback() {
            override fun onCaptureSuccess(image: ImageProxy) { k.resume(image) }
            override fun onError(e: ImageCaptureException) { k.resumeWithException(e) }
          })
        }
        result.put("state", "captured").put("width", image.width).put("height", image.height).put("format", image.format).put("rotationDegrees", image.imageInfo.rotationDegrees).put("bytes", image.planes[0].buffer.remaining())
        image.close()
      } finally { provider.unbindAll() }
    }
    val added = TrialFiles.tree(context).filter { (k, v) -> before[k] != v }
    return result.put("newOrChangedFiles", JSONObject(added))
  }
}
