package com.unfoldit.vault

import android.app.Activity
import android.content.ClipData
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.util.Log
import android.provider.CalendarContract
import java.time.LocalDate
import java.time.ZoneOffset

/** Opens the user's own email, dialler and calendar apps. Nothing here sends, dials or saves: the user does that there. */
internal object Outside {
  private fun start(context: Context, activity: Activity?, intent: Intent): Boolean = try {
    if (activity != null) activity.startActivity(intent) else context.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    true
  } catch (e: RuntimeException) {
    // The name of the failure only. The message would carry the address and the words.
    Log.w("UnfoldIt", "no app opened: ${e.javaClass.simpleName} at ${e.stackTrace.firstOrNull { it.className.startsWith("com.unfoldit") }?.lineNumber}")
    false
  }

  /** `assets`: IDs of the public notices to attach. Only email apps are offered. */
  fun email(context: Context, activity: Activity?, to: String, subject: String, body: String, assets: List<String>): Boolean {
    fun filled(intent: Intent) = intent.apply {
      if (to.isNotEmpty()) putExtra(Intent.EXTRA_EMAIL, arrayOf(to))
      putExtra(Intent.EXTRA_SUBJECT, subject).putExtra(Intent.EXTRA_TEXT, body)
    }
    val mailto = Uri.parse("mailto:${Uri.encode(to, "@.")}?subject=${Uri.encode(subject)}&body=${Uri.encode(body)}")
    if (assets.isEmpty()) return start(context, activity, filled(Intent(Intent.ACTION_SENDTO, mailto)))
    // A file cannot go with "mailto:". So: the screen of each app that writes mail gets the file, by name. A selector was refused on Android 16,
    // and naming only the app also offers its other screens, such as a chat.
    val apps = context.packageManager.queryIntentActivities(Intent(Intent.ACTION_SENDTO, Uri.parse("mailto:")), 0).map { it.activityInfo }.distinctBy { it.packageName }
    if (apps.isEmpty()) return false
    val files = ArrayList(assets.map { PublicAssets.uri(context, it) })
    val each = apps.map { app ->
      filled(Intent(if (files.size == 1) Intent.ACTION_SEND else Intent.ACTION_SEND_MULTIPLE).setType("application/pdf").setClassName(app.packageName, app.name)).apply {
        if (files.size == 1) putExtra(Intent.EXTRA_STREAM, files[0]) else putParcelableArrayListExtra(Intent.EXTRA_STREAM, files)
        clipData = ClipData.newRawUri("", files[0]).also { clip -> files.drop(1).forEach { clip.addItem(ClipData.Item(it)) } }
        addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
      }
    }
    return start(context, activity, if (each.size == 1) each[0] else Intent.createChooser(each[0], null).putExtra(Intent.EXTRA_INITIAL_INTENTS, each.drop(1).toTypedArray()))
  }

  fun dialler(context: Context, activity: Activity?, number: String): Boolean = start(context, activity, Intent(Intent.ACTION_DIAL, if (number.isEmpty()) Uri.parse("tel:") else Uri.fromParts("tel", number, null)))

  /** The calendar app's own "new event" screen, for one whole day. No calendar permission: the app cannot read or change a calendar. */
  fun calendar(context: Context, activity: Activity?, title: String, date: String, note: String): Boolean {
    val from = LocalDate.parse(date).atStartOfDay(ZoneOffset.UTC).toInstant().toEpochMilli()
    return start(context, activity, Intent(Intent.ACTION_INSERT).setData(CalendarContract.Events.CONTENT_URI)
      .putExtra(CalendarContract.Events.TITLE, title).putExtra(CalendarContract.Events.DESCRIPTION, note)
      .putExtra(CalendarContract.EXTRA_EVENT_ALL_DAY, true).putExtra(CalendarContract.EXTRA_EVENT_BEGIN_TIME, from).putExtra(CalendarContract.EXTRA_EVENT_END_TIME, from + 86_400_000L))
  }
}
