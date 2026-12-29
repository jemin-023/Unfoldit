package com.unfoldit.proof

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import expo.modules.core.interfaces.Package
import expo.modules.core.interfaces.ReactActivityLifecycleListener
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.util.UUID
import java.util.concurrent.Executors

private const val MAX_BYTES = 25L * 1024 * 1024

/** Remembers how each share arrived and what happened to its copy. Never stores a file name. */
internal object ShareStore {
  private val io = Executors.newSingleThreadExecutor()
  @Volatile var onChange: (() -> Unit)? = null

  private fun prefs(c: Context) = c.getSharedPreferences("phase0_shares", Context.MODE_PRIVATE)
  private fun folder(c: Context) = File(c.filesDir, "staging").apply { mkdirs() }
  private fun copy(c: Context, id: String) = File(folder(c), "$id.pdf")

  @Synchronized
  fun all(c: Context) = JSONArray(prefs(c).getString("shares", "[]"))

  @Synchronized
  private fun edit(c: Context, change: (JSONArray) -> Unit) {
    val list = all(c)
    change(list)
    check(prefs(c).edit().putString("shares", list.toString()).commit()) { "share not saved" }
    onChange?.invoke()
  }

  private fun each(c: Context, change: (JSONObject) -> Unit) = edit(c) { for (i in 0 until it.length()) change(it.getJSONObject(i)) }

  fun receive(c: Context, intent: Intent, cold: Boolean) {
    if (intent.action != Intent.ACTION_SEND || intent.type != "application/pdf") return
    if (intent.flags and Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY != 0) return
    @Suppress("DEPRECATION")
    val uri = intent.getParcelableExtra<Uri>(Intent.EXTRA_STREAM) ?: return
    if (uri.scheme != "content") return
    io.execute {
      val id = UUID.randomUUID().toString()
      val record = JSONObject().put("id", id).put("cold", cold).put("process", processId)
      try {
        val file = copy(c, id)
        c.contentResolver.openInputStream(uri)!!.use { input ->
          file.outputStream().use { out ->
            val buffer = ByteArray(64 * 1024)
            var total = 0L
            while (true) {
              val n = input.read(buffer)
              if (n < 0) break
              total += n
              require(total <= MAX_BYTES) { "too large" }
              out.write(buffer, 0, n)
            }
          }
        }
        record.put("sha256", file.inputStream().use { sha256(it) }).put("state", "received")
      } catch (e: Exception) {
        copy(c, id).delete()
        record.put("sha256", "").put("state", "failed")
      }
      edit(c) { it.put(record) }
    }
  }

  /** Either way the staged copy goes. Phase 0 has no cases to save it into. */
  fun decide(c: Context, id: String, keepResult: Boolean) = each(c) {
    if (it.getString("id") == id && it.getString("state") == "received") {
      copy(c, id).delete()
      it.put("state", if (keepResult) "accepted" else "cancelled")
    }
  }

  /** Runs when the app is opened again after a cancel, before anything else is cleaned. */
  fun verifyCancelled(c: Context) {
    val waiting = all(c).let { l -> (0 until l.length()).map { l.getJSONObject(it) } }.any { it.getString("state") == "cancelled" && !it.has("gone") }
    if (waiting) each(c) { if (it.getString("state") == "cancelled" && !it.has("gone")) it.put("gone", folder(c).list().isNullOrEmpty()) }
  }

  /** A copy left by a killed process is removed. A leftover from a cancelled share is reported, not hidden. */
  fun expireLeftovers(c: Context) {
    val list = all(c)
    val left = (0 until list.length()).map { list.getJSONObject(it) }.filter { it.getString("state") == "received" }
    if (left.isEmpty()) return
    each(c) { if (it.getString("state") == "received") { copy(c, it.getString("id")).delete(); it.put("state", "expired") } }
  }
}

/** Found by Expo autolinking because of its name. */
class NativeProofPackage : Package {
  override fun createReactActivityLifecycleListeners(activityContext: Context): List<ReactActivityLifecycleListener> = listOf(
    object : ReactActivityLifecycleListener {
      override fun onCreate(activity: Activity, savedInstanceState: Bundle?) {
        if (savedInstanceState == null) ShareStore.receive(activity.applicationContext, activity.intent, cold = true)
      }
      override fun onNewIntent(intent: Intent): Boolean {
        ShareStore.receive(activityContext.applicationContext, intent, cold = false)
        return false
      }
    }
  )
}
