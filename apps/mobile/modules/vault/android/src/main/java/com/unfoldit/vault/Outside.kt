package com.unfoldit.vault

import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.ClipData
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.provider.CalendarContract
import java.time.LocalDate
import java.time.ZoneOffset

/** Opens the user's own email, dialler and calendar apps. Nothing here sends, dials or saves: the user does that there. */
internal object Outside {
  private fun start(context: Context, activity: Activity?, intent: Intent): Boolean = try {
    if (activity != null) activity.startActivity(intent) else context.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    true
  } catch (e: ActivityNotFoundException) { false }

  /** `assets`: IDs of the public notices to attach. Only email apps are offered. */
  fun email(context: Context, activity: Activity?, to: String, subject: String, body: String, assets: List<String>): Boolean {
    val mailto = Uri.parse("mailto:${Uri.encode(to, "@.")}?subject=${Uri.encode(subject)}&body=${Uri.encode(body)}")
    val intent = if (assets.isEmpty()) Intent(Intent.ACTION_SENDTO, mailto) else {
      val files = ArrayList(assets.map { PublicAssets.uri(context, it) })
      Intent(if (files.size == 1) Intent.ACTION_SEND else Intent.ACTION_SEND_MULTIPLE).setType("application/pdf").apply {
        if (files.size == 1) putExtra(Intent.EXTRA_STREAM, files[0]) else putParcelableArrayListExtra(Intent.EXTRA_STREAM, files)
        clipData = ClipData.newRawUri("", files[0]).also { clip -> files.drop(1).forEach { clip.addItem(ClipData.Item(it)) } }
        addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        selector = Intent(Intent.ACTION_SENDTO, Uri.parse("mailto:"))
      }
    }
    if (to.isNotEmpty()) intent.putExtra(Intent.EXTRA_EMAIL, arrayOf(to))
    intent.putExtra(Intent.EXTRA_SUBJECT, subject).putExtra(Intent.EXTRA_TEXT, body)
    return start(context, activity, intent)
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
