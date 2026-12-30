package com.unfoldit.vault.reader

import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.ServiceConnection
import android.os.Bundle
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.Message
import android.os.Messenger
import android.os.ParcelFileDescriptor
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.TimeoutCancellationException
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withTimeout

/** The main process's side: one request with one descriptor at a time. A reader that dies or hangs fails that request, and the next one starts a new reader. */
internal class ReaderClient(private val context: Context) {
  private val one = Mutex()
  @Volatile private var service: CompletableDeferred<Messenger>? = null
  @Volatile private var waiting: CompletableDeferred<Bundle>? = null
  private var connection: ServiceConnection? = null

  @Synchronized private fun connect(): CompletableDeferred<Messenger> = service ?: CompletableDeferred<Messenger>().also { made ->
    service = made
    val c = object : ServiceConnection {
      override fun onServiceConnected(n: ComponentName, b: IBinder) { made.complete(Messenger(b)) }
      override fun onServiceDisconnected(n: ComponentName) = gone()
      override fun onNullBinding(n: ComponentName) = gone()
      override fun onBindingDied(n: ComponentName) = gone()
      private fun gone() { if (service === made) close(); made.completeExceptionally(Refused("reader-gone")) }
    }
    connection = c
    if (!context.bindService(Intent(context, ReaderService::class.java), c, Context.BIND_AUTO_CREATE)) { close(); made.completeExceptionally(Refused("reader-gone")) }
  }

  suspend fun call(op: Int, fd: ParcelFileDescriptor?, extra: Bundle.() -> Unit): Bundle = one.withLock {
    fd.use { _ ->
      val answer = CompletableDeferred<Bundle>(); waiting = answer
      try {
        withTimeout(60_000) {
          val reply = Messenger(Handler(Looper.getMainLooper()) { m -> answer.complete(m.data.also { it.classLoader = Bundle::class.java.classLoader }); true })
          connect().await().send(Message.obtain(null, op).apply { replyTo = reply; data = Bundle().apply { if (fd != null) putParcelable("fd", fd); extra() } })
          answer.await()
        }
      } catch (e: TimeoutCancellationException) { close(); throw Refused("timeout") } finally { waiting = null }
    }.also { r -> r.getString("why")?.let { throw Refused(it) } }
  }

  /** Lets the process end, and with it everything it still had in memory. */
  @Synchronized fun close() {
    connection?.let { runCatching { context.unbindService(it) } }; connection = null; service = null
    waiting?.completeExceptionally(Refused("closed"))
  }
}
