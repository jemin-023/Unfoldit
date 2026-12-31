package com.unfoldit.vault

import android.annotation.SuppressLint
import android.media.AudioFormat
import android.media.AudioRecord
import android.media.MediaDataSource
import android.media.MediaPlayer
import android.media.MediaRecorder
import java.io.ByteArrayOutputStream
import java.nio.ByteBuffer
import java.nio.ByteOrder

/** One spoken question, at most 30 seconds, only in memory: WAV, 16,000 a second, one channel. */
internal object Ear {
  private const val RATE = 16_000
  private const val MOST = 30 * RATE * 2
  private class Take(val recorder: AudioRecord) { val out = ByteArrayOutputStream(); @Volatile var on = true; lateinit var thread: Thread }
  private var take: Take? = null

  @SuppressLint("MissingPermission") // asked for by the screen, on a tap
  @Synchronized fun start(): Boolean {
    cancel()
    val least = AudioRecord.getMinBufferSize(RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT)
    if (least <= 0) return false
    val r = try { AudioRecord(MediaRecorder.AudioSource.VOICE_RECOGNITION, RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT, maxOf(least, 8192)) } catch (_: Exception) { return false }
    if (r.state != AudioRecord.STATE_INITIALIZED) { r.release(); return false }
    val t = Take(r); r.startRecording()
    t.thread = Thread { val b = ByteArray(4096); while (t.on && t.out.size() < MOST) { val n = r.read(b, 0, b.size); if (n <= 0) break; t.out.write(b, 0, minOf(n, MOST - t.out.size())) } }.also { it.start() }
    take = t
    return true
  }
  @Synchronized private fun end(): ByteArray? {
    val t = take ?: return null
    take = null; t.on = false; t.thread.join(1000)
    runCatching { t.recorder.stop() }; t.recorder.release()
    return t.out.toByteArray()
  }
  fun cancel() { end() }
  fun stop(): ByteArray? {
    val sound = end() ?: return null
    return ByteBuffer.allocate(44 + sound.size).order(ByteOrder.LITTLE_ENDIAN)
      .put("RIFF".toByteArray()).putInt(36 + sound.size).put("WAVEfmt ".toByteArray()).putInt(16).putShort(1).putShort(1).putInt(RATE).putInt(RATE * 2).putShort(2).putShort(16)
      .put("data".toByteArray()).putInt(sound.size).put(sound).array()
  }
}

/** Plays one answer from memory. Nothing is written to the phone. */
internal object Mouth {
  private var player: MediaPlayer? = null
  @Synchronized fun stop() { player?.let { runCatching { it.stop() }; it.release() }; player = null }
  @Synchronized fun play(sound: ByteArray, over: () -> Unit) {
    stop()
    val p = MediaPlayer(); player = p
    p.setDataSource(object : MediaDataSource() {
      override fun getSize() = sound.size.toLong()
      override fun readAt(at: Long, into: ByteArray, offset: Int, size: Int): Int {
        if (at >= sound.size) return -1
        val n = minOf(size, sound.size - at.toInt()); System.arraycopy(sound, at.toInt(), into, offset, n); return n
      }
      override fun close() = Unit
    })
    p.setOnPreparedListener { synchronized(this) { if (player === p) p.start() } }
    p.setOnCompletionListener { stop(); over() }
    p.setOnErrorListener { _, _, _ -> stop(); over(); true }
    p.prepareAsync()
  }
}
