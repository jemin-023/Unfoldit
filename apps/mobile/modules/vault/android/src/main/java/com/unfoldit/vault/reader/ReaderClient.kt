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
import kotlinx.coroutines.suspendCancellableCoroutine
import org.json.JSONObject
import kotlin.coroutines.resume
import kotlin.coroutines.resumeWithException

/** The main process's side: binds the reader, sends one request with one descriptor, and waits for the text it sends back. */
internal class ReaderClient(private val context: Context) {
  private var service: Messenger? = null
  private var connection: ServiceConnection? = null

  suspend fun connect(): Unit = suspendCancellableCoroutine { k ->
    if (service != null) { k.resume(Unit); return@suspendCancellableCoroutine }
    val c = object : ServiceConnection {
      override fun onServiceConnected(n: ComponentName, b: IBinder) { service = Messenger(b); if (k.isActive) k.resume(Unit) }
      override fun onServiceDisconnected(n: ComponentName) { service = null }
      override fun onNullBinding(n: ComponentName) { if (k.isActive) k.resumeWithException(IllegalStateException("reader gave no binder")) }
      override fun onBindingDied(n: ComponentName) { service = null; if (k.isActive) k.resumeWithException(IllegalStateException("reader binding died")) }
    }
    connection = c
    val ok = context.bindService(Intent(context, ReaderService::class.java), c, Context.BIND_AUTO_CREATE)
    if (!ok) k.resumeWithException(IllegalStateException("bindService refused"))
  }

  suspend fun call(op: Int, fd: ParcelFileDescriptor? = null, extra: Bundle.() -> Unit = {}): JSONObject {
    connect()
    return suspendCancellableCoroutine { k ->
      val reply = Messenger(Handler(Looper.getMainLooper()) { m -> if (k.isActive) k.resume(JSONObject(m.data.getString("json") ?: "{}")); true })
      val msg = Message.obtain(null, op).apply { replyTo = reply; data = Bundle().apply { if (fd != null) putParcelable("fd", fd); extra() } }
      try { service!!.send(msg) } catch (e: Exception) { service = null; k.resumeWithException(e) }
    }
  }

  fun close() { connection?.let { try { context.unbindService(it) } catch (_: Exception) {} }; connection = null; service = null }
}
