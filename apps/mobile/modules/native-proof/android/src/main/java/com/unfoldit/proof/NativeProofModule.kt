package com.unfoldit.proof

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.provider.Settings
import androidx.work.Data
import androidx.work.OneTimeWorkRequest
import androidx.work.WorkManager
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.util.UUID
import java.util.concurrent.TimeUnit

private const val SAVE_REPORT = 4107

class NativeProofModule : Module() {
  private val context: Context get() = appContext.reactContext?.applicationContext ?: throw Exceptions.ReactContextLost()
  private var speech: Speech? = null
  private var saving: Pair<Promise, String>? = null
  private fun speech() = speech ?: Speech(context).also { speech = it }

  override fun definition() = ModuleDefinition {
    Name("NativeProof")
    Events("onShare")

    OnCreate { ShareStore.onChange = { sendEvent("onShare", emptyMap<String, Any>()) } }
    OnDestroy { ShareStore.onChange = null; speech?.close() }
    OnActivityEntersBackground { speech?.stop() }

    AsyncFunction("appIdentity") {
      val info = context.packageManager.getPackageInfo(context.packageName, PackageManager.GET_META_DATA)
      mapOf(
        "appId" to context.packageName,
        "buildId" to (context.packageManager.getApplicationInfo(context.packageName, PackageManager.GET_META_DATA).metaData?.getString("com.unfoldit.BUILD_ID") ?: ""),
        "versionCode" to info.longVersionCode.toDouble(),
        "apkSha256" to File(context.packageCodePath).inputStream().use { sha256(it) },
        "splitApks" to (context.applicationInfo.splitSourceDirs?.size ?: 0),
      )
    }

    Function("now") { moment(context).let { mapOf("at" to it.getLong("at").toDouble(), "boot" to it.getInt("boot")) } }
    Function("airplaneMode") { Settings.Global.getInt(context.contentResolver, Settings.Global.AIRPLANE_MODE_ON, 0) == 1 }

    AsyncFunction("renderPage") { asset: String, page: Int, width: Int, regions: List<Map<String, Any>> ->
      PageRenderer.render(context, asset, page, width, regions)
    }

    /** Looks for text in every file whose path starts with the given prefix, so journal and WAL are included. */
    AsyncFunction("findInFiles") { prefix: String, text: String ->
      val start = File(prefix)
      val needle = String(text.toByteArray(), Charsets.ISO_8859_1)
      val files = start.parentFile?.listFiles { f -> f.isFile && f.name.startsWith(start.name) }.orEmpty()
      mapOf(
        "files" to files.map { it.name.removePrefix(start.name).ifEmpty { "main" } }.sorted(),
        "bytes" to files.sumOf { it.length() }.toDouble(),
        "found" to files.any { it.readBytes().toString(Charsets.ISO_8859_1).contains(needle) },
      )
    }

    /** Reads every file the app has stored and looks for the text, as UTF-8 and as UTF-16. Links are not followed. Self-test app only. */
    AsyncFunction("scanPrivateFiles") { text: String ->
      check(context.packageName.endsWith(".selftest")) { "self-test app only" }
      require(text.length >= 8)
      val control = "control-" + UUID.randomUUID()
      val planted = File(context.cacheDir, "scan-control.txt").apply { writeText("before " + control + " after") }
      try {
        val roots = listOfNotNull(context.dataDir, context.externalCacheDir, context.getExternalFilesDir(null))
        val files = roots.flatMap { r -> r.walkTopDown().onEnter { !java.nio.file.Files.isSymbolicLink(it.toPath()) }.filter { it.isFile }.toList() }
        val all = files.map { f -> f to runCatching { Pair(containsText(f, text), containsText(f, control)) }.getOrNull() }
        mapOf(
          "files" to all.count { it.second != null },
          "unreadable" to all.count { it.second == null },
          "found" to all.filter { it.second?.first == true }.map { it.first.name },
          "control" to all.any { it.first == planted && it.second?.second == true },
        )
      } finally { planted.delete() }
    }

    AsyncFunction("writePlainFile") { path: String, text: String -> File(path).writeText(text) }
    AsyncFunction("deleteFile") { path: String -> File(path).delete() }

    Function("shares") { ShareStore.all(context).toString() }
    AsyncFunction("decideShare") { id: String, keepResult: Boolean -> ShareStore.decide(context, id, keepResult) }

    Function("trials") { TrialStore.all(context).toString() }
    AsyncFunction("startTrial") { kind: String, settings: String ->
      require(kind in setOf("background", "process-death", "force-stop") && settings in setOf("default", "changed"))
      val workId = UUID.randomUUID().toString()
      TrialStore.add(context, workId, kind, settings)
      WorkManager.getInstance(context).enqueue(
        OneTimeWorkRequest.Builder(ProofWorker::class.java)
          .setInitialDelay(31, TimeUnit.SECONDS)
          .setInputData(Data.Builder().putString("workId", workId).build())
          .build()
      )
      workId
    }

    AsyncFunction("voices") { promise: Promise -> speech().voices(promise) }
    AsyncFunction("speak") { text: String, voice: String, promise: Promise -> speech().speak(text, voice, promise) }

    AsyncFunction("saveReport") { name: String, json: String, promise: Promise ->
      val activity = appContext.currentActivity ?: throw Exceptions.MissingActivity()
      saving?.first?.resolve(false)
      saving = promise to json
      activity.startActivityForResult(
        Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, name),
        SAVE_REPORT,
      )
    }

    OnActivityResult { _, result ->
      if (result.requestCode != SAVE_REPORT) return@OnActivityResult
      val (promise, json) = saving ?: return@OnActivityResult
      saving = null
      val uri: Uri? = result.data?.data
      if (result.resultCode != Activity.RESULT_OK || uri == null) return@OnActivityResult promise.resolve(false)
      val ok = runCatching { context.contentResolver.openOutputStream(uri, "wt")!!.use { it.write(json.toByteArray()) } }.isSuccess
      promise.resolve(ok)
    }
  }
}
