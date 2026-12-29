package com.unfoldit.proof

import android.content.Context
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import android.speech.tts.Voice
import expo.modules.kotlin.Promise
import java.util.UUID
import java.util.concurrent.atomic.AtomicBoolean

internal class Speech(private val context: Context) {
  private var engine: TextToSpeech? = null
  private var ready: Boolean? = null
  private val waiting = mutableListOf<(TextToSpeech?) -> Unit>()

  @Synchronized
  private fun withEngine(use: (TextToSpeech?) -> Unit) {
    when (ready) {
      true -> use(engine)
      false -> use(null)
      null -> {
        waiting += use
        if (engine == null) engine = TextToSpeech(context) { status -> started(status == TextToSpeech.SUCCESS) }
      }
    }
  }

  @Synchronized
  private fun started(ok: Boolean) {
    ready = ok
    waiting.forEach { it(if (ok) engine else null) }
    waiting.clear()
  }

  /** "No network needed" is only what the engine says. It is discovery, not approval for private text. */
  private fun usable(v: Voice) = !v.isNetworkConnectionRequired &&
    TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED !in (v.features ?: emptySet()) && v.locale.language in setOf("en", "hi")

  fun voices(promise: Promise) = withEngine { tts ->
    val found = runCatching { tts?.voices }.getOrNull().orEmpty().filter(::usable)
      .sortedWith(compareByDescending<Voice> { it.locale.country == "IN" }.thenByDescending { it.quality }.thenBy { it.name })
    promise.resolve(found.map { mapOf("name" to it.name, "language" to it.locale.toLanguageTag()) })
  }

  fun speak(text: String, voiceName: String, promise: Promise) = withEngine { tts ->
    val voice = runCatching { tts?.voices }.getOrNull()?.firstOrNull { it.name == voiceName && usable(it) }
    val answered = AtomicBoolean(false)
    fun answer(result: String) { if (answered.compareAndSet(false, true)) promise.resolve(result) }
    if (tts == null || voice == null || tts.setVoice(voice) != TextToSpeech.SUCCESS) return@withEngine answer("failed")
    tts.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
      override fun onStart(id: String?) {}
      override fun onDone(id: String?) = answer("completed")
      @Deprecated("Deprecated in Java") override fun onError(id: String?) = answer("failed")
      override fun onError(id: String?, code: Int) = answer("failed")
      override fun onStop(id: String?, interrupted: Boolean) = answer("failed")
    })
    if (tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, UUID.randomUUID().toString()) != TextToSpeech.SUCCESS) answer("failed")
  }

  fun stop() { engine?.stop() }
  fun close() { engine?.shutdown(); engine = null; ready = false }
}
