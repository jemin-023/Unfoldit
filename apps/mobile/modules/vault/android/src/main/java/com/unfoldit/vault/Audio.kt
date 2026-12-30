package com.unfoldit.vault

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.os.Handler
import android.os.Looper

/** One thing that makes a sound: a recording or the phone's voice. */
internal interface Sounding { fun silence() }

/**
 * The one owner of all sound, so two voices can never be heard together. Every start and every stop gives a new playback ID. Whatever
 * still arrives under an older ID is dropped, whether it is "ready", "started" or "finished". It does not matter whether app lock is on.
 */
internal class Audio(private val context: Context, private val tell: (Int, String, String?) -> Unit) {
  private val main = Handler(Looper.getMainLooper())
  private val manager = context.getSystemService(AudioManager::class.java)
  private var id = 0
  private var now: Sounding? = null
  private var front = true
  private var focused = false

  val attributes: AudioAttributes = AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build()
  /** Another app that wants the sound gets it, also when it would be content with a quieter voice. */
  private val focus = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT).setAudioAttributes(attributes).setWillPauseWhenDucked(true)
    .setOnAudioFocusChangeListener({ if (it < 0) { synchronized(this) { focused = false }; stop("sound-taken") } }, main).build()
  private val noisy = object : BroadcastReceiver() { override fun onReceive(c: Context, i: Intent) = stop("headphones") }

  fun open() { latest = this; context.registerReceiver(noisy, IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY)) }
  fun close() { stop("closed"); runCatching { context.unregisterReceiver(noisy) }; if (latest === this) latest = null }

  /**
   * Gives the new ID, or -1. `after` is the line that has just finished: if anything stopped the sound since then, the next line does
   * not start by itself. A press of a button gives 0 and always starts a new one, as long as the app is in front.
   */
  @Synchronized fun begin(after: Int, start: (Int) -> Sounding): Int {
    if (!front || (after != 0 && after != id)) return -1
    drop()
    if (!focused) focused = manager.requestAudioFocus(focus) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED
    if (!focused) return -1
    val mine = ++id
    now = start(mine)
    return mine
  }
  @Synchronized fun current(which: Int) = which == id && now != null && front
  fun onMain(work: () -> Unit) { main.post(work) }

  fun started(which: Int) { if (current(which)) tell(which, "started", null) }
  @Synchronized fun finished(which: Int) { if (current(which)) { now = null; tell(which, "finished", null) } }
  @Synchronized fun failed(which: Int, why: String) { if (current(which)) { drop(); release(); tell(which, "failed", why) } }

  /** Always a new ID, also between two lines, so that nothing goes on by itself afterwards. */
  @Synchronized fun stop(why: String) { val old = id; drop(); release(); id++; tell(old, "stopped", why) }
  private fun drop() { val was = now; now = null; runCatching { was?.silence() } }
  private fun release() { if (focused) manager.abandonAudioFocusRequest(focus); focused = false }

  companion object {
    @Volatile private var latest: Audio? = null
    /** Called by Android itself, before any JavaScript hears about it. */
    fun left() { latest?.run { synchronized(this) { front = false }; stop("left") } }
    fun back() { latest?.run { synchronized(this) { front = true } } }
  }
}
