package com.unfoldit.vault

import android.content.ComponentName
import android.content.Context
import android.content.ContextWrapper
import android.content.Intent
import android.content.ServiceConnection
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.os.IBinder
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import android.speech.tts.Voice as SystemVoice
import java.util.concurrent.Executor

/** What exactly was tested on this phone. If any part of it is different now, the voice is not used. */
internal data class Approval(val language: String, val voice: String, val versionCode: Long, val signer: String, val phone: String)

/**
 * Android may quietly pick another speech app when the wanted one is missing or fails. It has to bind to it through this context, and here
 * every other app is refused. Each connection is looked at again when it is made, also when Android makes it anew by itself.
 */
internal class OnlyThis(base: Context, private val wanted: () -> String) : ContextWrapper(base) {
  val refused = mutableListOf<String>()
  @Volatile var connected: ComponentName? = null
  @Volatile var times = 0
  private val watched = mutableMapOf<ServiceConnection, ServiceConnection>()

  override fun getApplicationContext(): Context = this
  private fun allowed(i: Intent): Boolean {
    val asked = i.component?.packageName ?: i.`package`
    return (asked != null && asked == wanted()).also { if (!it) synchronized(refused) { refused += asked ?: "unnamed" } }
  }
  private inner class Watch(val inner: ServiceConnection) : ServiceConnection {
    override fun onServiceConnected(name: ComponentName, binder: IBinder?) {
      times++
      if (name.packageName != wanted()) { synchronized(refused) { refused += name.packageName }; connected = null; return }
      connected = name
      inner.onServiceConnected(name, binder)
    }
    override fun onServiceDisconnected(name: ComponentName) { connected = null; inner.onServiceDisconnected(name) }
    override fun onBindingDied(name: ComponentName) { connected = null; inner.onBindingDied(name) }
    override fun onNullBinding(name: ComponentName) { connected = null; inner.onNullBinding(name) }
  }
  private fun watch(c: ServiceConnection) = synchronized(watched) { watched.getOrPut(c) { Watch(c) } }
  override fun bindService(i: Intent, c: ServiceConnection, flags: Int) = allowed(i) && super.bindService(i, watch(c), flags)
  override fun bindService(i: Intent, c: ServiceConnection, flags: BindServiceFlags) = allowed(i) && super.bindService(i, watch(c), flags)
  override fun bindService(i: Intent, flags: Int, e: Executor, c: ServiceConnection) = allowed(i) && super.bindService(i, flags, e, watch(c))
  override fun bindService(i: Intent, flags: BindServiceFlags, e: Executor, c: ServiceConnection) = allowed(i) && super.bindService(i, flags, e, watch(c))
  override fun unbindService(c: ServiceConnection) { connected = null; super.unbindService(synchronized(watched) { watched.remove(c) } ?: c) }
}

/** The phone's own voice, for private lines. No text is handed over before the speech app and the voice were both checked. */
internal class Voice(private val context: Context, private val audio: Audio) {
  companion object {
    const val APP = "com.google.android.tts"
    fun usable(v: SystemVoice) = !v.isNetworkConnectionRequired && TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED !in (v.features ?: emptySet())
  }
  @Volatile private var only = APP
  private var gate = OnlyThis(context) { only }
  private var engine: TextToSpeech? = null
  private var ready: Boolean? = null
  private val waiting = mutableListOf<(TextToSpeech?) -> Unit>()

  /** On the main thread only. */
  private fun withEngine(use: (TextToSpeech?) -> Unit) {
    if (ready == true && gate.connected == null) close() // it went away: start over, through the same checks
    when (ready) {
      true -> use(engine)
      else -> {
        waiting += use
        if (engine == null) {
          val g = OnlyThis(context) { only }.also { gate = it }
          ready = null
          engine = TextToSpeech(g, { status -> audio.onMain { if (g === gate) began(status == TextToSpeech.SUCCESS) } }, APP)
        }
      }
    }
  }
  private fun began(ok: Boolean) {
    val good = ok && gate.connected?.packageName == APP
    ready = good
    val all = waiting.toList(); waiting.clear()
    val tts = engine
    if (!good) { runCatching { tts?.shutdown() }; engine = null; ready = null }
    all.forEach { it(if (good) tts else null) }
  }
  fun close() { runCatching { engine?.shutdown() }; engine = null; ready = null }

  private fun signedBy(sha256: String) = sha256.length == 64 && context.packageManager.hasSigningCertificate(APP, sha256.chunked(2).map { it.toInt(16).toByte() }.toByteArray(), PackageManager.CERT_INPUT_SHA256)
  private fun version() = runCatching { context.packageManager.getPackageInfo(APP, 0).longVersionCode }.getOrDefault(-1)
  private fun voices(tts: TextToSpeech?) = runCatching { tts?.voices }.getOrNull().orEmpty()
  private fun same(a: Approval) = a.phone == Build.FINGERPRINT && a.versionCode == version() && signedBy(a.signer)

  /** Per language: "approved", "unapproved", or "no-voice" when nothing usable is installed. No text goes to the speech app for this. */
  fun states(approvals: List<Approval>, answer: (Map<String, String>) -> Unit) = audio.onMain {
    withEngine { tts ->
      val here = voices(tts).filter(::usable)
      answer(listOf("en", "hi").associateWith { l ->
        val a = approvals.firstOrNull { it.language == l }
        if (tts != null && here.none { it.locale.language == l }) "no-voice" else if (a != null && same(a) && here.any { it.name == a.voice && it.locale.language == l }) "approved" else "unapproved"
      })
    }
  }

  private inner class One(val id: Int) : Sounding { override fun silence() { audio.onMain { if (speaking == id) { speaking = 0; runCatching { engine?.stop() } } } } }
  private var speaking = 0

  fun speak(after: Int, text: String, a: Approval, speed: Float): Int = audio.begin(after) { id ->
    audio.onMain { if (audio.current(id)) withEngine { tts -> hand(id, tts, text, a, speed) } }
    One(id)
  }
  private fun hand(id: Int, tts: TextToSpeech?, text: String, a: Approval, speed: Float) {
    if (!audio.current(id)) return // stopped while the speech app was starting: the text never leaves
    val voice = voices(tts).firstOrNull { it.name == a.voice && usable(it) && it.locale.language == a.language }
    if (tts == null || voice == null || gate.connected?.packageName != APP || !same(a)) return audio.failed(id, "not-verified")
    if (tts.setVoice(voice) != TextToSpeech.SUCCESS || tts.voice?.name != a.voice) return audio.failed(id, "not-verified")
    say(id, tts, text, speed)
  }
  private fun say(id: Int, tts: TextToSpeech, text: String, speed: Float) {
    tts.setAudioAttributes(audio.attributes)
    tts.setSpeechRate(speed)
    tts.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
      private fun mine(x: String?) = x == id.toString()
      override fun onStart(x: String?) { if (mine(x)) audio.started(id) }
      override fun onDone(x: String?) { if (mine(x)) audio.onMain { audio.finished(id) } }
      @Deprecated("Deprecated in Java") override fun onError(x: String?) { if (mine(x)) audio.onMain { audio.failed(id, "engine") } }
      override fun onError(x: String?, code: Int) { if (mine(x)) audio.onMain { audio.failed(id, "engine $code") } }
    })
    if (!audio.current(id)) return
    speaking = id
    if (tts.speak(text, TextToSpeech.QUEUE_FLUSH, Bundle(), id.toString()) != TextToSpeech.SUCCESS) audio.failed(id, "engine")
  }

  // Self-test app only, with made-up text only.

  fun facts(answer: (Map<String, Any?>) -> Unit) = audio.onMain {
    withEngine { tts ->
      val info = runCatching { context.packageManager.getPackageInfo(APP, PackageManager.GET_SIGNING_CERTIFICATES) }.getOrNull()
      answer(mapOf(
        "app" to APP, "versionCode" to version().toDouble(), "versionName" to info?.versionName, "phone" to Build.FINGERPRINT, "connected" to gate.connected?.flattenToShortString(),
        "signers" to info?.signingInfo?.let { if (it.hasMultipleSigners()) it.apkContentsSigners else it.signingCertificateHistory }?.map { PublicFeed.sha256(it.toByteArray()) },
        "voices" to voices(tts).filter { it.locale.language in setOf("en", "hi") && it.locale.country == "IN" }.sortedBy { it.name }.map { mapOf("name" to it.name, "language" to it.locale.toLanguageTag(), "network" to it.isNetworkConnectionRequired, "installed" to (TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED !in (it.features ?: emptySet())), "quality" to it.quality) },
      ))
    }
  }
  /** Any voice, also one that needs the network. Only this way can the observer on the PC be proven. */
  fun trial(text: String, name: String): Int = audio.begin(0) { id ->
    audio.onMain {
      withEngine { tts ->
        val v = voices(tts).firstOrNull { it.name == name }
        if (audio.current(id)) { if (tts == null || v == null || tts.setVoice(v) != TextToSpeech.SUCCESS) audio.failed(id, "no such voice") else say(id, tts, text, 1f) }
      }
    }
    One(id)
  }
  /** Allows only an app that does not exist, so the real one has to be refused like any other. */
  fun refuse(on: Boolean) { only = if (on) "com.example.no.such.app" else APP }
  fun restart() = audio.onMain { close() }
  fun gateSays(): Map<String, Any?> = mapOf("connected" to gate.connected?.packageName, "refused" to synchronized(gate.refused) { gate.refused.toList() }, "connections" to gate.times)
}
