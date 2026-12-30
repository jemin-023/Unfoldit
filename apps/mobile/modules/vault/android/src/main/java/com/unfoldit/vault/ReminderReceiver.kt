package com.unfoldit.vault

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/** An alarm came, or something that makes Android forget alarms or move the clock. */
class ReminderReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    val app = context.applicationContext
    if (intent.action == Reminders.FIRE) intent.data?.lastPathSegment?.let { Reminders.fire(app, it) } else Reminders.restore(app, true)
  }
}
