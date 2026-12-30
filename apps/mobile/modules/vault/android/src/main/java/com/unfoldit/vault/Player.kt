package com.unfoldit.vault

import android.content.Context
import android.media.MediaPlayer
import android.media.PlaybackParams
import java.util.concurrent.Executors

/** Plays an approved recording that comes with the app. The exact bytes are checked each time, before anything is heard. */
internal class Player(private val context: Context, private val audio: Audio) {
  private val work = Executors.newSingleThreadExecutor()
  private class One : Sounding {
    var player: MediaPlayer? = null
    var over = false
    @Synchronized override fun silence() { over = true; player?.let { runCatching { it.stop() }; it.release() }; player = null }
  }

  fun play(after: Int, file: String, sha256: String, speed: Float): Int {
    if (!Regex("[a-z0-9.-]+\\.mp3").matches(file)) return -1
    return audio.begin(after) { id ->
      One().also { one ->
        work.execute {
          val good = runCatching { context.assets.open(file).use { PublicFeed.sha256(it.readBytes()) } == sha256 }.getOrDefault(false)
          audio.onMain { if (good) start(one, id, file, speed) else audio.failed(id, "digest") }
        }
      }
    }
  }
  private fun start(one: One, id: Int, file: String, speed: Float) {
    if (!audio.current(id)) return // asked before taking the player's own lock, because the owner of the sound takes them the other way round
    synchronized(one) {
      if (one.over) return
      val p = MediaPlayer()
      one.player = p
      try {
        p.setAudioAttributes(audio.attributes)
        context.assets.openFd(file).use { p.setDataSource(it.fileDescriptor, it.startOffset, it.length) }
        p.setOnPreparedListener {
          if (!audio.current(id)) return@setOnPreparedListener
          synchronized(one) {
            if (one.over) return@setOnPreparedListener
            it.playbackParams = PlaybackParams().setSpeed(speed).setPitch(1f)
            it.start() // the speed alone makes it sound already, but only this tells Android that it does
          }
          audio.started(id)
        }
        p.setOnCompletionListener { synchronized(one) { one.player?.release(); one.player = null }; audio.finished(id) }
        p.setOnErrorListener { _, _, _ -> audio.failed(id, "player"); true }
        p.prepareAsync()
      } catch (_: Exception) { audio.onMain { audio.failed(id, "player") } }
    }
  }
}
