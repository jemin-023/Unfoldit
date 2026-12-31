package com.unfoldit.vault

import android.Manifest
import android.app.Activity
import android.app.ActivityManager
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.net.Uri
import android.os.BatteryManager
import android.os.Build
import android.os.PowerManager
import android.provider.MediaStore
import com.unfoldit.vault.reader.ReaderClient
import com.unfoldit.vault.reader.ReaderService
import com.unfoldit.vault.reader.Refused
import expo.modules.interfaces.permissions.Permissions
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.ByteArrayOutputStream
import java.io.File
import android.util.Base64

/** The one reader and the one folder of sealed files. Used by the module and by the page view. */
internal object Papers {
  private var client: ReaderClient? = null
  @Synchronized fun reader(c: Context) = client ?: ReaderClient(c.applicationContext).also { client = it }
  fun files(c: Context) = SealedFiles(File(c.noBackupFilesDir, "papers"))
  @Synchronized fun close() { FileKey.wipe(); client?.close(); client = null }

  fun kind(bytes: ByteArray) = if (Waiting.mimeOf(bytes) == "application/pdf") "pdf" else "image"
  suspend fun draw(c: Context, fileId: String, page: Int, turn: Int, corners: FloatArray?): Bitmap {
    val bytes = files(c).read(FileKey.get(), fileId)
    val r = reader(c).call(ReaderService.OP_DRAW, SealedFiles.memory(bytes)) { putString("kind", kind(bytes)); putInt("page", page); putInt("turn", turn); corners?.let { putFloatArray("corners", it) } }
    r.classLoader = Bitmap::class.java.classLoader
    @Suppress("DEPRECATION") return r.getParcelable<Bitmap>("picture") ?: throw NotTaken("damaged")
  }
}

/** Bringing papers in. The key, the files and the decoded pages stay on this side. */
class CaptureModule : Module() {
  private val context: Context get() = appContext.reactContext?.applicationContext ?: throw Exceptions.ReactContextLost()
  private var asking: Promise? = null
  private var many = false

  private fun open(promise: Promise, intent: Intent, several: Boolean) {
    val activity = appContext.currentActivity ?: throw Exceptions.MissingActivity()
    asking?.resolve(null); asking = promise; many = several
    try { activity.startActivityForResult(intent, REQUEST) } catch (e: Exception) { asking = null; promise.resolve(null) }
  }
  private fun openAny(several: Boolean, types: Array<String>) = Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(if (types.size == 1) types[0] else "*/*")
    .putExtra(Intent.EXTRA_MIME_TYPES, types).putExtra(Intent.EXTRA_ALLOW_MULTIPLE, several)

  private fun chosen(code: Int, data: Intent?) {
    val promise = asking ?: return; asking = null
    val uris = if (code != Activity.RESULT_OK || data == null) emptyList() else data.clipData?.let { c -> (0 until c.itemCount).mapNotNull { c.getItemAt(it).uri } } ?: listOfNotNull(data.data)
    val c = context
    Thread {
      var why: String? = null
      val ids = uris.mapNotNull { u: Uri -> try { Waiting.fromUri(c, u) } catch (e: NotTaken) { why = e.why; null } catch (_: Exception) { why = "unreadable"; null } }
      promise.resolve(mapOf("picked" to ids, "refused" to why))
    }.start()
  }

  private suspend fun <T> safely(work: suspend () -> T): Any? = withContext(Dispatchers.IO) {
    try { work() } catch (e: NotTaken) { mapOf("ok" to false, "why" to e.why) } catch (e: Refused) { mapOf("ok" to false, "why" to if (e.why in WORDS) e.why else "unreadable") }
  }

  override fun definition() = ModuleDefinition {
    Name("Capture")
    Events("onShare", "onSoundOver")
    OnCreate { Waiting.tell = { sendEvent("onShare", emptyMap<String, Any>()) } }
    OnDestroy { Waiting.tell = null }
    OnActivityResult { _, r -> if (r.requestCode == REQUEST) chosen(r.resultCode, r.data) }

    AsyncFunction("pick") { photos: Boolean, max: Int, promise: Promise ->
      open(promise, when {
        !photos -> openAny(false, arrayOf("application/pdf", "image/*"))
        Build.VERSION.SDK_INT >= 33 && max > 1 -> Intent(MediaStore.ACTION_PICK_IMAGES).setType("image/*").putExtra(MediaStore.EXTRA_PICK_IMAGES_MAX, minOf(max, MediaStore.getPickImagesMaxLimit()))
        else -> openAny(max > 1, arrayOf("image/*"))
      }, photos)
    }.runOnQueue(Queues.MAIN)

    /** Checks what was brought, and keeps it under the file key. */
    AsyncFunction("seal") Coroutine { picked: String, fileId: String ->
      safely {
        val item = Waiting.item(picked); val bytes = Waiting.read(context, picked); val key = FileKey.get()
        if (item.kind == "text") throw NotTaken("type")
        val pages = Papers.reader(context).call(ReaderService.OP_COUNT, SealedFiles.memory(bytes)) { putString("kind", item.kind) }.getInt("pages")
        if (pages > 40) throw NotTaken("too-many-pages")
        Papers.files(context).write(key, fileId, bytes)
        Waiting.drop(context, picked)
        mapOf("ok" to true, "pages" to pages, "file" to mapOf("id" to fileId, "kind" to "original", "mime" to item.mime, "bytes" to bytes.size, "sha256" to SealedFiles.sha256(bytes), "pageId" to null))
      }
    }
    AsyncFunction("letGo") Coroutine { picked: String -> withContext(Dispatchers.IO) { Waiting.drop(context, picked) } }
    Function("shares") { Waiting.list().map { mapOf("picked" to it.id, "kind" to it.kind, "mime" to it.mime, "bytes" to it.bytes) } }
    Function("shareRefused") { Waiting.refused() }
    Function("shareLost") { Waiting.wasLost(context) }
    AsyncFunction("shareText") Coroutine { picked: String ->
      safely {
        val text = try { Charsets.UTF_8.newDecoder().decode(java.nio.ByteBuffer.wrap(Waiting.read(context, picked))).toString() } catch (_: java.nio.charset.CharacterCodingException) { throw NotTaken("not-text") }
        if (text.codePointCount(0, text.length) > 20_000) throw NotTaken("too-large")
        mapOf("ok" to true, "text" to text)
      }
    }

    /** The words and measures of one page, as JSON text. */
    AsyncFunction("recogniseText") Coroutine { fileId: String, page: Int, turn: Int, corners: List<Double>? ->
      withContext(Dispatchers.IO) {
        val bytes = Papers.files(context).read(FileKey.get(), fileId)
        Papers.reader(context).call(ReaderService.OP_READ, SealedFiles.memory(bytes)) {
          putString("kind", Papers.kind(bytes)); putInt("page", page); putInt("turn", turn); corners?.let { c -> putFloatArray("corners", FloatArray(8) { c[it].toFloat() }) }
        }.getString("json") ?: throw NotTaken("damaged")
      }
    }
    AsyncFunction("renderKept") Coroutine { fileId: String, page: Int, turn: Int, corners: List<Double>?, asId: String, pageId: String ->
      withContext(Dispatchers.IO) {
        val b = Papers.draw(context, fileId, page, turn, corners?.let { c -> FloatArray(8) { c[it].toFloat() } })
        val out = ByteArrayOutputStream(); b.compress(Bitmap.CompressFormat.JPEG, 85, out); b.recycle()
        val bytes = out.toByteArray(); Papers.files(context).write(FileKey.get(), asId, bytes)
        mapOf("id" to asId, "kind" to "page", "mime" to "image/jpeg", "bytes" to bytes.size, "sha256" to SealedFiles.sha256(bytes), "pageId" to pageId)
      }
    }

    /** The picture of one page, for a reading that the user asked for. It leaves this side only after that yes, and is not written anywhere. */
    AsyncFunction("pagePicture") Coroutine { fileId: String, page: Int, turn: Int, corners: List<Double>? ->
      withContext(Dispatchers.IO) {
        val b = Papers.draw(context, fileId, page, turn, corners?.let { c -> FloatArray(8) { c[it].toFloat() } })
        val most = maxOf(b.width, b.height); val small = if (most <= 2200) b else Bitmap.createScaledBitmap(b, b.width * 2200 / most, b.height * 2200 / most, true)
        val out = ByteArrayOutputStream(); small.compress(Bitmap.CompressFormat.JPEG, 85, out); if (small !== b) small.recycle(); b.recycle()
        Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP)
      }
    }
    AsyncFunction("micState") { promise: Promise -> Permissions.getPermissionsWithPermissionsManager(appContext.permissions, promise, Manifest.permission.RECORD_AUDIO) }
    AsyncFunction("micAsk") { promise: Promise -> Permissions.askForPermissionsWithPermissionsManager(appContext.permissions, promise, Manifest.permission.RECORD_AUDIO) }
    AsyncFunction("micStart") Coroutine { -> withContext(Dispatchers.IO) { Mouth.stop(); Ear.start() } }
    AsyncFunction("micStop") Coroutine { -> withContext(Dispatchers.IO) { Ear.stop()?.let { Base64.encodeToString(it, Base64.NO_WRAP) } } }
    AsyncFunction("micCancel") Coroutine { -> withContext(Dispatchers.IO) { Ear.cancel() } }
    AsyncFunction("playSound") { sound: String -> Mouth.play(Base64.decode(sound, Base64.NO_WRAP)) { sendEvent("onSoundOver") } }
    Function("stopSound") { Mouth.stop() }

    Function("resources") {
      val power = context.getSystemService(PowerManager::class.java); val battery = context.getSystemService(BatteryManager::class.java)
      val heat = if (Build.VERSION.SDK_INT >= 29) power.currentThermalStatus else 0
      val memory = ActivityManager.MemoryInfo().also { context.getSystemService(ActivityManager::class.java).getMemoryInfo(it) }
      mapOf("freeBytes" to context.filesDir.usableSpace.toDouble(), "heat" to if (heat >= 3) "severe" else if (heat == 2) "warm" else "normal",
        "battery" to battery.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY), "charging" to battery.isCharging, "saver" to power.isPowerSaveMode, "memoryLow" to memory.lowMemory)
    }
    AsyncFunction("removeFiles") Coroutine { ids: List<String> -> withContext(Dispatchers.IO) { val f = Papers.files(context); ids.filter { f.remove(it) } } }
    Function("closeFiles") { Papers.close() }
    AsyncFunction("destroyFiles") Coroutine { -> withContext(Dispatchers.IO) { Papers.close(); Papers.files(context).clear(); for (i in Waiting.list()) Waiting.drop(context, i.id) } }

    AsyncFunction("cameraState") { promise: Promise -> Permissions.getPermissionsWithPermissionsManager(appContext.permissions, promise, Manifest.permission.CAMERA) }
    AsyncFunction("cameraAsk") { promise: Promise -> Permissions.askForPermissionsWithPermissionsManager(appContext.permissions, promise, Manifest.permission.CAMERA) }

    /** Self-test app only: public and made-up pages that come with it, and what the reader process may not do. The answer is also left where the PC can fetch it. */
    AsyncFunction("readerCheck") Coroutine { asset: String ->
      check(context.packageName.endsWith(".selftest")) { "self-test app only" }
      withContext(Dispatchers.IO) {
        val r = Papers.reader(context); val out = org.json.JSONObject().put("asset", asset); val start = System.nanoTime()
        try {
          if (asset == "probe") {
            val marker = File(context.filesDir, "probe-marker.txt").also { it.writeText("made-up marker") }
            try {
              out.put("main", com.unfoldit.vault.reader.Probe.run(context, marker.path, "")).put("reader", org.json.JSONObject(r.call(ReaderService.OP_PROBE, null) { putString("marker", marker.path) }.getString("json")!!))
            } finally { marker.delete() }
          } else {
            val bytes = context.assets.open(asset).use { it.readBytes() }; val kind = Papers.kind(bytes); val pages = org.json.JSONArray()
            val count = r.call(ReaderService.OP_COUNT, SealedFiles.memory(bytes)) { putString("kind", kind) }.getInt("pages")
            for (p in 1..count) pages.put(org.json.JSONObject(r.call(ReaderService.OP_READ, SealedFiles.memory(bytes)) { putString("kind", kind); putInt("page", p) }.getString("json")!!)
              .put("pageId", "${asset.substringBeforeLast('.')}-p$p").put("reading", 1).put("transform", org.json.JSONObject().put("turn", 0).put("corners", org.json.JSONObject.NULL)))
            out.put("pages", pages)
          }
        } catch (e: Exception) { out.put("error", "${e.javaClass.simpleName}: ${e.message}") }
        val text = out.put("ms", (System.nanoTime() - start) / 1_000_000).toString()
        File(context.getExternalFilesDir(null), "reader").also { it.mkdirs() }.resolve("$asset.json").writeText(text)
        text
      }
    }

    View(SealedPageView::class) {
      Name("SealedPage")
      Events("onDrawn", "onFailed")
      Prop("fileId") { v: SealedPageView, x: String -> v.fileId = x }
      Prop("page") { v: SealedPageView, x: Int -> v.page = x }
      Prop("turn") { v: SealedPageView, x: Int -> v.turn = x }
      Prop("corners") { v: SealedPageView, x: List<Double>? -> v.corners = x }
      Prop("marks") { v: SealedPageView, x: List<List<Double>> -> v.marks = x }
      OnViewDidUpdateProps { v: SealedPageView -> v.show() }
      OnViewDestroys { v: SealedPageView -> v.end() }
    }
    View(CameraPaneView::class) {
      Name("CameraPane")
      Events("onHint")
      Prop("torch") { v: CameraPaneView, on: Boolean -> v.torch(on) }
      AsyncFunction("take") { v: CameraPaneView, promise: Promise -> v.take(promise) }.runOnQueue(Queues.MAIN)
      OnViewDestroys { v: CameraPaneView -> v.end() }
    }
  }

  companion object {
    const val REQUEST = 7305
    private val WORDS = setOf("too-large", "damaged", "password")
  }
}
