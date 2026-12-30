package com.unfoldit.vault

import android.app.AlarmManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.work.Data
import androidx.work.ExistingWorkPolicy
import androidx.work.OneTimeWorkRequest
import androidx.work.WorkManager
import org.json.JSONArray
import org.json.JSONObject
import java.time.Instant
import java.time.LocalDateTime
import java.time.ZoneId
import java.time.ZonedDateTime
import java.util.concurrent.TimeUnit

/**
 * The reminders of the plans, as far as a locked phone may know them: a random ID and a time each, and one general sentence.
 * Alarms are the ordinary ones, so Android may bring them late. Each has a background job beside it for phones that drop alarms.
 * Nothing here can name a case, because it has no name.
 */
internal object Reminders {
  private const val FILE = "unfoldit-reminders"
  private const val CHANNEL = "reminders"
  private const val NOTICE = 2
  private const val JOBS = "unfoldit-reminder"
  const val FIRE = "com.unfoldit.vault.REMIND"
  const val TAPPED = "com.unfoldit.OPEN_REMINDER"
  private const val LATE = 24 * 3_600_000L

  private class One(val id: String, val at: String, val notAfter: Long?)
  private fun prefs(context: Context) = context.getSharedPreferences(FILE, Context.MODE_PRIVATE)
  private fun list(context: Context): List<One> {
    val a = runCatching { JSONArray(prefs(context).getString("list", "[]")) }.getOrDefault(JSONArray())
    return (0 until a.length()).map { a.getJSONObject(it) }.map { One(it.getString("id"), it.getString("at"), if (it.isNull("notAfter")) null else it.getLong("notAfter")) }
  }
  private fun keep(context: Context, items: List<One>) {
    val a = JSONArray()
    items.forEach { a.put(JSONObject().put("id", it.id).put("at", it.at).put("notAfter", it.notAfter ?: JSONObject.NULL)) }
    prefs(context).edit().putString("list", a.toString()).apply()
  }

  private fun trial(one: One) = one.id.startsWith("trial")
  /**
   * When a reminder that is due may be shown: now, later, or never (null). Never after its last day has ended where it counts,
   * which is six hours after `notAfter`, and never between 21:00 and 08:00.
   */
  private fun showAt(one: One, now: Long): Long? {
    if (trial(one)) return now
    val t = ZonedDateTime.ofInstant(Instant.ofEpochMilli(now), ZoneId.systemDefault())
    val at = if (t.hour >= 21) t.plusDays(1).withHour(8).withMinute(0).toInstant().toEpochMilli() else if (t.hour < 8) t.withHour(8).withMinute(0).toInstant().toEpochMilli() else now
    return if (one.notAfter != null && at > one.notAfter + 6 * 3_600_000L) null else at
  }
  private fun schedule(context: Context, id: String, at: Long) {
    manager(context).setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, alarm(context, id))
    job(context, id, at - System.currentTimeMillis())
  }

  /** The time on this phone's clock today, but not after the moment it has to come by, and never at night. */
  private fun time(one: One): Long {
    val zone = ZoneId.systemDefault()
    var at = LocalDateTime.parse(one.at).atZone(zone)
    if (one.notAfter != null && one.notAfter < at.toInstant().toEpochMilli()) at = ZonedDateTime.ofInstant(Instant.ofEpochMilli(one.notAfter), zone)
    if (trial(one)) return at.toInstant().toEpochMilli() // the self-test app's own trial, at any hour
    if (at.hour >= 21) at = at.withHour(20).withMinute(0) else if (at.hour < 8) at = at.minusDays(1).withHour(20).withMinute(0)
    return at.toInstant().toEpochMilli()
  }
  private fun alarm(context: Context, id: String) = PendingIntent.getBroadcast(context, 0,
    Intent(context, ReminderReceiver::class.java).setAction(FIRE).setData(Uri.parse("unfoldit://reminder/${Uri.encode(id)}")), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
  private val manager: (Context) -> AlarmManager = { it.getSystemService(AlarmManager::class.java) }

  private fun job(context: Context, id: String, wait: Long) = WorkManager.getInstance(context).enqueueUniqueWork("$JOBS-$id", ExistingWorkPolicy.REPLACE,
    OneTimeWorkRequest.Builder(ReminderWorker::class.java).setInitialDelay(wait, TimeUnit.MILLISECONDS).setInputData(Data.Builder().putString("id", id).build()).addTag(JOBS).build())

  /** Replaces all. A time that has already gone is left out: the user is in the app and sees it there. */
  @Synchronized fun set(context: Context, items: List<Map<String, Any?>>, words: String) {
    val old = list(context)
    old.forEach { manager(context).cancel(alarm(context, it.id)) }
    WorkManager.getInstance(context).cancelAllWorkByTag(JOBS)
    val new = items.map { One(it["id"] as String, it["at"] as String, (it["notAfter"] as Number?)?.toLong()) }
    // The self-test app's trial stays when the plans' list is replaced. Deleting everything (no words) removes it too.
    val trial = if (words.isEmpty() || new.any { it.id.startsWith("trial") }) emptyList() else old.filter { it.id.startsWith("trial") }
    if (words.isNotEmpty()) prefs(context).edit().putString("words", words).apply()
    keep(context, (new + trial).filter { time(it) > System.currentTimeMillis() })
    restore(context, false)
  }
  /** After a restart, a clock or zone change, an update or a force stop. `missed`: show what came due while the phone was off. */
  @Synchronized fun restore(context: Context, missed: Boolean) {
    val now = System.currentTimeMillis()
    var due = false
    val left = list(context).mapNotNull { one ->
      val at = time(one)
      if (at > now) { schedule(context, one.id, at); return@mapNotNull one }
      if (!missed || now - at > LATE) return@mapNotNull null
      val show = showAt(one, now) ?: return@mapNotNull null
      if (show <= now) { due = true; null } else { schedule(context, one.id, show); One(one.id, local(show), one.notAfter) }
    }
    keep(context, left)
    if (due) show(context)
  }
  /** An alarm or its job came. The first one wins; the other finds nothing, or a time that is still ahead. */
  @Synchronized fun fire(context: Context, id: String) {
    val items = list(context)
    val one = items.firstOrNull { it.id == id } ?: return
    val now = System.currentTimeMillis()
    if (time(one) > now + 60_000) return
    val show = if (now - time(one) > LATE) null else showAt(one, now)
    if (show != null && show > now) {
      keep(context, items.map { if (it.id == id) One(id, local(show), one.notAfter) else it })
      schedule(context, id, show)
      return
    }
    keep(context, items.filter { it.id != id })
    if (show != null) show(context)
  }
  private fun local(millis: Long) = LocalDateTime.ofInstant(Instant.ofEpochMilli(millis), ZoneId.systemDefault()).withSecond(0).withNano(0).toString()

  fun state(context: Context): Map<String, Any?> {
    val items = list(context)
    return mapOf("count" to items.size, "next" to items.minOfOrNull { time(it) }?.let { Instant.ofEpochMilli(it).toString() }, "lastShown" to prefs(context).getString("lastShown", null))
  }
  private fun show(context: Context) {
    if (UpdateNotice.state(context) != "allowed") return
    prefs(context).edit().putString("lastShown", Instant.now().toString()).apply()
    val manager = context.getSystemService(NotificationManager::class.java)
    if (Build.VERSION.SDK_INT >= 26) manager.createNotificationChannel(NotificationChannel(CHANNEL, "Reminders", NotificationManager.IMPORTANCE_DEFAULT))
    val open = context.packageManager.getLaunchIntentForPackage(context.packageName)!!.setPackage(context.packageName).putExtra(TAPPED, true).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP)
    manager.notify(NOTICE, NotificationCompat.Builder(context, CHANNEL).setSmallIcon(R.drawable.unfoldit_updates).setContentTitle("UnfoldIt").setContentText(prefs(context).getString("words", "") ?: "")
      .setVisibility(NotificationCompat.VISIBILITY_PUBLIC).setCategory(Notification.CATEGORY_REMINDER).setAutoCancel(true)
      .setContentIntent(PendingIntent.getActivity(context, 1, open, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)).build())
  }
}
