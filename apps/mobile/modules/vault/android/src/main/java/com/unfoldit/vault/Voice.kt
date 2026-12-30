package com.unfoldit.vault

import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import android.speech.tts.Voice as SystemVoice

/** What exactly was tested on this phone. If any part of it is different now, the voice is not used. */
internal data class Approval(val language: String, val voice: String, val versionCode: Long, val signer: String, val phone: String)

/**
 * The phone's own voice, for private lines. No text is handed over before the speech app and the voice were both checked.
 *
 * Android may quietly pick another speech app when the wanted one is missing or fails, and it does not say so. On Android 16 it also makes the
 * connection in its own system service, where an app cannot watch it. So there must be nothing else to pick: private lines are spoken only
 * while Google's app is the one and only speech app on the phone. That is asked before connecting, after connecting, and before every line.
 */
internal class Voice(private val context: Context, private val audio: Audio) {
  companion object {
    const val APP = "com.google.android.tts"
    fun usable(v: SystemVoice) = !v.isNetworkConnectionRequired && TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED !in (v.features ?: emptySet())
  }
  private var engine: TextToSpeech? = null
  private var ready: Boolean? = null
  private val waiting = mutableListOf<(TextToSpeech?) -> Unit>()

  /** Every speech app that Android could connect to at this moment. */
  fun apps(): List<String> = context.packageManager.queryIntentServices(Intent(TextToSpeech.Engine.INTENT_ACTION_TTS_SERVICE), 0).map { it.serviceInfo.packageName }.distinct().sorted()
  private fun alone() = apps() == listOf(APP)

  /** On the main thread only. A connection that was made while there was a choice is never used. */
  private fun withEngine(use: (TextToSpeech?) -> Unit) {
    if (!alone()) { close(); return use(null) }
    if (ready == true && voices(engine).isEmpty()) close() // it went away: start over, through the same checks
    if (ready == true) return use(engine)
    waiting += use
    if (engine != null) return
    val mine = ++attempt
    engine = TextToSpeech(context, { status -> audio.onMain { if (mine == attempt) began(status == TextToSpeech.SUCCESS) } }, APP)
  }
  private var attempt = 0
  private fun began(ok: Boolean) {
    val good = ok && alone()
    val tts = engine
    val all = waiting.toList()
    waiting.clear()
    if (good) ready = true else close()
    all.forEach { it(if (good) tts else null) }
  }
  fun close() { attempt++; runCatching { engine?.shutdown() }; engine = null; ready = null; val left = waiting.toList(); waiting.clear(); left.forEach { it(null) } }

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
    if (tts == null || voice == null || !alone() || !same(a)) { close(); return audio.failed(id, "not-verified") }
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
        "app" to APP, "versionCode" to version().toDouble(), "versionName" to info?.versionName, "phone" to Build.FINGERPRINT, "apps" to apps(),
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
  /** The checked way with a made-up line: everything a private line goes through, for the voice named here. */
  fun checked(text: String, a: Approval) = speak(0, text, a, 1f)
}
