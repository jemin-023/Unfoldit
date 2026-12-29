package com.unfoldit.proof

import android.content.Context
import android.os.Process
import android.os.SystemClock
import android.provider.Settings
import org.json.JSONArray
import org.json.JSONObject
import java.util.UUID

/** Changes whenever Android starts a new process for the app. */
internal val processId: String = UUID.randomUUID().toString()

internal fun moment(context: Context, at: Long = SystemClock.elapsedRealtime()): JSONObject = JSONObject()
  .put("at", at)
  .put("boot", Settings.Global.getInt(context.contentResolver, Settings.Global.BOOT_COUNT, 0))

/** Public test data only. It is never stored in, or read from, the encrypted database. */
internal object TrialStore {
  private fun prefs(c: Context) = c.getSharedPreferences("phase0_trials", Context.MODE_PRIVATE)

  @Synchronized
  fun all(c: Context) = JSONArray(prefs(c).getString("trials", "[]"))

  @Synchronized
  private fun change(c: Context, edit: (JSONObject) -> Unit) {
    val list = all(c)
    for (i in 0 until list.length()) edit(list.getJSONObject(i))
    check(prefs(c).edit().putString("trials", list.toString()).commit()) { "trial not saved" }
  }

  @Synchronized
  fun add(c: Context, workId: String, kind: String, settings: String) {
    val trial = JSONObject().put("workId", workId).put("kind", kind).put("appId", c.packageName)
      .put("settings", settings).put("queued", moment(c)).put("queuedProcess", processId)
    check(prefs(c).edit().putString("trials", all(c).put(trial).toString()).commit()) { "trial not saved" }
  }

  fun markLeft(c: Context) = change(c) { if (!it.has("left")) it.put("left", moment(c)) }

  /** Only the first return counts. It is never replaced. */
  fun markReturned(c: Context) = change(c) {
    if (it.has("left") && !it.has("firstReturn")) it.put("firstReturn", moment(c)).put("returnProcessStart", moment(c, Process.getStartElapsedRealtime()))
  }

  fun markWork(c: Context, workId: String, edit: (JSONObject) -> Unit) = change(c) {
    if (it.getString("workId") == workId) edit(it)
  }
}
