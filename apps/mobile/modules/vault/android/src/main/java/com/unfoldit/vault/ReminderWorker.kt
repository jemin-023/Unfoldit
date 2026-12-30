package com.unfoldit.vault

import android.content.Context
import androidx.work.Worker
import androidx.work.WorkerParameters

/**
 * The second way a reminder can arrive. Some phones take an app's alarms away while the app is frozen in the background;
 * a background job for the same time may still be run. Whichever comes first shows the reminder, the other finds nothing to do.
 */
class ReminderWorker(context: Context, params: WorkerParameters) : Worker(context, params) {
  override fun doWork(): Result {
    inputData.getString("id")?.let { Reminders.fire(applicationContext, it) }
    return Result.success()
  }
}
