package com.unfoldit.vault

import android.app.KeyguardManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.TrafficStats
import android.os.Build
import android.os.Process
import android.os.SystemClock
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import java.io.File
import java.net.HttpURLConnection
import java.net.URL

class VaultModule : Module() {
  private val context: Context get() = appContext.reactContext?.applicationContext ?: throw Exceptions.ReactContextLost()
  private var watch: LockWatch? = null
  private var words = "UnfoldIt" to ""
  private val one = Mutex()
  private var lastUnlock = "none"
  private var trial = false
  @Volatile private var tapped = false
  @Volatile private var reminded = false
  private val checks by lazy { Checks(context) }
  private val copy = SaveCopy()
  private var audio: Audio? = null
  private var voice: Voice? = null
  private var player: Player? = null
  private fun approval(m: Map<String, Any?>) = Approval(m["language"] as String, m["voice"] as String, (m["versionCode"] as Number).toLong(), m["signer"] as String, m["phone"] as String)
  private fun place(folder: String, prefix: String) = VaultKeys(File(context.noBackupFilesDir, folder), prefix, true, SystemPrompt({ appContext.currentActivity }, { words }, { lastUnlock = it })).apply { tidy() }
  private val mine by lazy { place("vault", "unfoldit.vault.").also { it.opened = FileKey::set } }
  private val practice by lazy { place("vault-trial", "unfoldit.trial.") }
  private val keys get() = if (trial) practice else mine

  private fun selfTestOnly() = check(context.packageName.endsWith(".selftest")) { "self-test app only" }

  /** One change at a time. The answer is a value or a named failure, and never says more than that. */
  private suspend fun answer(work: suspend () -> Any?): Map<String, Any?> = one.withLock {
    withContext(Dispatchers.IO) {
      try { mapOf("ok" to true, "value" to work().takeIf { it !is Unit }) }
      catch (e: Failed) { mapOf("ok" to false, "failure" to e.reason) }
      catch (e: CancellationException) { throw e }
      catch (e: Exception) { mapOf("ok" to false, "failure" to "unavailable") }
    }
  }

  override fun definition() = ModuleDefinition {
    Name("Vault")
    Events("onDeviceLocked", "onSound", "onInbox", "onNoticeTapped", "onReminderTapped")

    OnCreate {
      Hints.atStart(context, checks.on)
      // A force stop takes every alarm away. They are set again when the app is opened.
      Reminders.restore(context, false)
      FeedWorker.arrived = { sendEvent("onInbox", emptyMap<String, Any>()) }
      // Older phones cannot check who signed the speech app. There, everything stays as text.
      if (Build.VERSION.SDK_INT >= 28) audio = Audio(context) { id, what, why -> sendEvent("onSound", mapOf("id" to id, "type" to what, "reason" to why)) }.also { it.open(); voice = Voice(context, it); player = Player(context, it) }
      watch = LockWatch(context) { audio?.stop("locked"); sendEvent("onDeviceLocked", emptyMap<String, Any>()) }.also { it.start() }
    }
    OnActivityEntersForeground { UpdateNotice.inFront = true; UpdateNotice.remove(context) }
    OnActivityEntersBackground { UpdateNotice.inFront = false }
    OnNewIntent { intent ->
      if (intent.getBooleanExtra(UpdateNotice.TAPPED, false)) { tapped = true; intent.removeExtra(UpdateNotice.TAPPED); sendEvent("onNoticeTapped", emptyMap<String, Any>()) }
      if (intent.getBooleanExtra(Reminders.TAPPED, false)) { reminded = true; intent.removeExtra(Reminders.TAPPED); sendEvent("onReminderTapped", emptyMap<String, Any>()) }
    }

    // The plan's reminders: random IDs and times only.
    Function("setReminders") { list: List<Map<String, Any?>>, words: String -> Reminders.set(context, list, words) }
    Function("reminderState") { Reminders.state(context) }
    Function("reminderTapped") {
      val intent = appContext.currentActivity?.intent
      val yes = reminded || intent?.getBooleanExtra(Reminders.TAPPED, false) == true
      reminded = false; intent?.removeExtra(Reminders.TAPPED)
      yes
    }
    // The user's own apps. Each answers "opened" or "no-app".
    Function("openEmail") { to: String, subject: String, body: String, assets: List<String> -> if (Outside.email(context, appContext.currentActivity, to, subject, body, assets)) "opened" else "no-app" }
    Function("openDialler") { number: String -> if (Outside.dialler(context, appContext.currentActivity, number)) "opened" else "no-app" }
    Function("openCalendar") { title: String, date: String, note: String -> if (Outside.calendar(context, appContext.currentActivity, title, date, note)) "opened" else "no-app" }

    // Checks while the app is closed. Every function here takes list names and settings only, never anything about a paper.
    Function("scheduleChecks") { o: Map<String, Any?> -> checks.set(o["on"] as Boolean, o["unmeteredOnly"] as Boolean, (o["bundles"] as List<*>).map { it as String }, o["words"] as String) }
    Function("listenTo") { bundles: List<String> -> checks.listenTo(bundles) }
    Function("checks") { mapOf("decided" to checks.decided, "on" to checks.on, "unmeteredOnly" to checks.unmeteredOnly, "bundles" to checks.bundles, "announced" to checks.announced, "push" to Hints.AVAILABLE) }
    Function("checkSoon") { delaySeconds: Int -> checks.soon(delaySeconds.toLong()) }
    AsyncFunction("readInbox") { bundle: String -> checks.inbox.read(bundle) }
    AsyncFunction("clearInbox") { bundle: String -> checks.inbox.clear(bundle) }
    Function("noteKept") { bundle: String, seq: Int, made: String, revoked: List<String> -> checks.note(bundle, Held(seq, made, revoked.toSet())) }
    Function("lastLook") { checks.lastLook() }
    Function("forgetChecks") { checks.forget() }
    Function("noticeState") { UpdateNotice.state(context) }
    AsyncFunction("askNotice") { promise: Promise ->
      val permissions = appContext.permissions
      if (Build.VERSION.SDK_INT < 33 || permissions == null) promise.resolve(UpdateNotice.state(context))
      else { checks.askedNotice = true; permissions.askForPermissions({ promise.resolve(UpdateNotice.state(context)) }, android.Manifest.permission.POST_NOTIFICATIONS) }
    }
    Function("openAppSettings") { runCatching { context.startActivity(Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS, android.net.Uri.fromParts("package", context.packageName, null)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }.isSuccess }
    /** True once after the notification was tapped. */
    Function("noticeTapped") {
      val intent = appContext.currentActivity?.intent
      val yes = tapped || intent?.getBooleanExtra(UpdateNotice.TAPPED, false) == true
      tapped = false; intent?.removeExtra(UpdateNotice.TAPPED)
      yes
    }

    OnDestroy { FeedWorker.arrived = null; audio?.close(); voice?.close(); audio = null; voice = null; player = null; watch?.stop(); watch = null }

    // Sound. Each call gives the playback ID, or -1 when nothing was started.
    Function("playRecording") { after: Int, file: String, sha256: String, speed: Double -> player?.play(after, file, sha256, speed.toFloat()) ?: -1 }
    /** Private text goes only to the speech app and the voice named here, and only if both are still what was tested. */
    Function("playPhone") { after: Int, text: String, a: Map<String, Any?>, speed: Double -> voice?.speak(after, text, approval(a), speed.toFloat()) ?: -1 }
    Function("silence") { audio?.stop("asked"); Unit }
    AsyncFunction("voiceStates") { approvals: List<Map<String, Any?>>, promise: Promise -> voice?.states(approvals.map(::approval)) { promise.resolve(it) } ?: promise.resolve(emptyMap<String, String>()) }
    Function("openVoiceSettings") { runCatching { context.startActivity(Intent("com.android.settings.TTS_SETTINGS").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }.isSuccess }

    AsyncFunction("voiceFacts") { promise: Promise -> selfTestOnly(); voice!!.facts { promise.resolve(it) } }
    Function("voiceChecked") { text: String, a: Map<String, Any?> -> selfTestOnly(); voice!!.checked(text, approval(a)) }
    Function("voiceTrial") { text: String, name: String -> selfTestOnly(); voice!!.trial(text, name) }
    /** The second speech app is only in the self-test build. It is switched on for the refusal test, and counts the lines it is given. */
    Function("voiceOther") { on: Boolean -> selfTestOnly(); context.packageManager.setComponentEnabledSetting(ComponentName(context, "com.unfoldit.vault.OtherSpeech"), if (on) PackageManager.COMPONENT_ENABLED_STATE_ENABLED else PackageManager.COMPONENT_ENABLED_STATE_DISABLED, PackageManager.DONT_KILL_APP) }
    Function("voiceOtherHeard") { selfTestOnly(); context.getSharedPreferences("other-speech", 0).getInt("heard", 0) }
    AsyncFunction("voiceOtherTalk") { text: String, promise: Promise ->
      selfTestOnly()
      var tts: android.speech.tts.TextToSpeech? = null
      tts = android.speech.tts.TextToSpeech(context, { s -> val r = tts?.speak(text, android.speech.tts.TextToSpeech.QUEUE_FLUSH, null, "control") ?: -9; promise.resolve("init $s speak $r") }, context.packageName)
    }

    AsyncFunction("status") Coroutine { ->
      answer {
        mapOf(
          "exists" to keys.exists(), "slots" to keys.slots().toList(),
          "screenLock" to context.getSystemService(KeyguardManager::class.java).isDeviceSecure,
          "lockSupported" to (Build.VERSION.SDK_INT >= 30),
        )
      }
    }
    AsyncFunction("create") Coroutine { -> answer { keys.create() } }
    AsyncFunction("openDevice") Coroutine { -> answer { keys.openDevice() } }
    AsyncFunction("openLocked") Coroutine { -> answer { keys.openLocked() } }
    AsyncFunction("openRecovery") Coroutine { code: String -> answer { keys.openRecovery(code) } }
    AsyncFunction("turnLockOn") Coroutine { -> answer { keys.turnLockOn() } }
    AsyncFunction("confirmCode") Coroutine { code: String -> answer { keys.confirmCode(code) } }
    AsyncFunction("turnLockOff") Coroutine { -> answer { keys.turnLockOff() } }
    AsyncFunction("newCode") Coroutine { -> answer { keys.newCode() } }
    AsyncFunction("forget") Coroutine { -> answer { keys.forget() } }
    AsyncFunction("destroy") Coroutine { -> answer { keys.destroy() } }

    /** The words on Android's unlock window. */
    Function("promptWords") { title: String, detail: String -> words = title to detail }
    /** Blocks screenshots, for the screen that shows the code. */
    Function("secureScreen") { on: Boolean -> appContext.currentActivity?.let { Shield.secure(it, on) }; Unit }
    /** Takes off the sheet that Android put over the app when it was left. */
    Function("uncover") { appContext.currentActivity?.let { Shield.uncover(it) }; Unit }
    /** Time since the phone started. It keeps going while the phone sleeps, and nobody can set it back. */
    Function("elapsed") { SystemClock.elapsedRealtime().toDouble() }
    Function("freeBytes") { context.filesDir.usableSpace.toDouble() }

    /** One public page as a picture, held in memory only. Covered parts are painted over before it leaves here. */
    AsyncFunction("renderPage") { asset: String, page: Int, width: Int, covers: List<List<Double>> -> PageView.render(context, asset, page, width, covers) }
    /** The size of a database with its journal, or -1 when there is none. */
    Function("databaseBytes") { name: String ->
      val files = File(context.filesDir, "SQLite").listFiles { f -> f.name == name || f.name.startsWith("$name-") }.orEmpty()
      if (files.none { it.name == name }) -1.0 else files.sumOf { it.length() }.toDouble()
    }

    /** One public update or release. The address is fixed here and cannot be changed from outside. */
    AsyncFunction("publicGet") Coroutine { path: String -> withContext(Dispatchers.IO) { PublicFeed.get(context, path) } }
    AsyncFunction("verifyFeed") { key: String, text: String, signature: String -> PublicFeed.verify(key, text, signature) }
    AsyncFunction("digestBytes") { bytes: ByteArray -> PublicFeed.sha256(bytes) }
    AsyncFunction("digestText") { text: String -> text.toByteArray().let { mapOf("sha256" to PublicFeed.sha256(it), "bytes" to it.size) } }
    /** Taken from the bytes of a public file that comes with the app. */
    AsyncFunction("digestAsset") { asset: String -> context.assets.open(asset).use { PublicFeed.sha256(it.readBytes()) } }

    AsyncFunction("choosePlace") { name: String, type: String, promise: Promise -> copy.choose(appContext.currentActivity ?: throw Exceptions.MissingActivity(), name, type, promise) }
    AsyncFunction("writeCopy") { text: String -> copy.write(context, text.toByteArray()) }
    AsyncFunction("writeFile") { bytes: ByteArray -> copy.write(context, bytes) }
    AsyncFunction("dropPlace") { -> copy.drop(context) }
    OnActivityResult { _, result -> if (result.requestCode == SaveCopy.REQUEST) copy.chosen(result.resultCode, result.data?.data) }

    AsyncFunction("selfTest") Coroutine { -> selfTestOnly(); withContext(Dispatchers.IO) { SelfTest(File(context.noBackupFilesDir, "vault-selftest")).run() + ("an email app is given the packed notice" to PublicAssets.check(context)) } }
    /** What Android counted for this app since the phone started. Negative when it does not say. */
    Function("traffic") { selfTestOnly(); listOf(TrafficStats.getUidRxBytes(Process.myUid()).toDouble(), TrafficStats.getUidTxBytes(Process.myUid()).toDouble()) }
    /** One request with nothing in it, to show that the counters would notice traffic. */
    AsyncFunction("trafficControl") { ->
      selfTestOnly()
      (URL("https://example.com/").openConnection() as HttpURLConnection).run { connectTimeout = 4000; readTimeout = 4000; try { inputStream.use { it.readBytes().size } } finally { disconnect() } }
    }
    AsyncFunction("exportDatabase") { name: String ->
      selfTestOnly()
      require(Regex("phase-\\d\\d-sample\\.db").matches(name))
      File(File(context.filesDir, "SQLite"), name).copyTo(File(context.getExternalFilesDir(null), name), overwrite = true).path
    }
    /** The lock trial on the self-test app uses its own vault, so a saved one is never touched. */
    Function("useTrial") { on: Boolean -> selfTestOnly(); trial = on }
    Function("lastUnlock") { lastUnlock }
    /** Stands in for a removed screen lock, on the self-test app's own throwaway vault. */
    AsyncFunction("removeLockedKey") Coroutine { -> selfTestOnly(); answer { keys.removeLockedKey() } }
  }
}
