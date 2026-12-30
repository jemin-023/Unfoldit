package com.unfoldit.vault

import android.media.AudioFormat
import android.speech.tts.SynthesisCallback
import android.speech.tts.SynthesisRequest
import android.speech.tts.TextToSpeech
import android.speech.tts.TextToSpeechService

/** A real second speech app that says nothing. It only counts the lines it was given, so a test can show that it was given none. */
class OtherSpeech : TextToSpeechService() {
  override fun onIsLanguageAvailable(language: String?, country: String?, variant: String?) = TextToSpeech.LANG_COUNTRY_AVAILABLE
  override fun onLoadLanguage(language: String?, country: String?, variant: String?) = TextToSpeech.LANG_COUNTRY_AVAILABLE
  override fun onGetLanguage(): Array<String> = arrayOf("eng", "IND", "")
  override fun onStop() {}
  override fun onSynthesizeText(request: SynthesisRequest?, callback: SynthesisCallback?) {
    val kept = getSharedPreferences("other-speech", 0)
    kept.edit().putInt("heard", kept.getInt("heard", 0) + 1).commit()
    callback?.start(16000, AudioFormat.ENCODING_PCM_16BIT, 1); callback?.done()
  }
}
