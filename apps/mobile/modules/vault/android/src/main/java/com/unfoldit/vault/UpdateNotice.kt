package com.unfoldit.vault

import android.Manifest
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat

/** One general notification. A locked phone cannot know which paper is affected, so it never says so, and it counts nothing. */
internal object UpdateNotice {
  private const val CHANNEL = "updates"
  private const val ID = 1
  const val TAPPED = "com.unfoldit.OPEN_UPDATES"
  @Volatile var inFront = false

  fun state(context: Context): String = when {
    Build.VERSION.SDK_INT >= 33 && context.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED -> if (Checks(context).askedNotice) "refused" else "not-asked"
    NotificationManagerCompat.from(context).areNotificationsEnabled() -> "allowed"
    else -> "refused"
  }
  fun show(context: Context, words: String) {
    if (inFront || state(context) != "allowed") return
    val manager = context.getSystemService(NotificationManager::class.java)
    if (Build.VERSION.SDK_INT >= 26) manager.createNotificationChannel(NotificationChannel(CHANNEL, "Updates", NotificationManager.IMPORTANCE_DEFAULT).apply { setShowBadge(false) })
    val open = context.packageManager.getLaunchIntentForPackage(context.packageName)!!.setPackage(context.packageName).putExtra(TAPPED, true).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP)
    manager.notify(ID, NotificationCompat.Builder(context, CHANNEL).setSmallIcon(R.drawable.unfoldit_updates).setContentTitle("UnfoldIt").setContentText(words)
      .setVisibility(NotificationCompat.VISIBILITY_PUBLIC).setCategory(Notification.CATEGORY_STATUS).setOnlyAlertOnce(true).setAutoCancel(true)
      .setContentIntent(PendingIntent.getActivity(context, 0, open, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)).build())
  }
  fun remove(context: Context) = context.getSystemService(NotificationManager::class.java).cancel(ID)
}
