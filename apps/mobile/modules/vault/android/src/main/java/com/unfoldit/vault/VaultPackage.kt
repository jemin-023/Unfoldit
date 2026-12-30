package com.unfoldit.vault

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.os.Bundle
import expo.modules.core.interfaces.Package
import expo.modules.core.interfaces.ReactActivityLifecycleListener

/** Hides the recent-apps picture before the first screen is drawn. Expo finds this by its file name. */
class VaultPackage : Package {
  override fun createReactActivityLifecycleListeners(activityContext: Context): List<ReactActivityLifecycleListener> = listOf(
    object : ReactActivityLifecycleListener {
      override fun onCreate(activity: Activity, savedInstanceState: Bundle?) { Shield.start(activity); if (savedInstanceState == null) Waiting.fromShare(activity.applicationContext, activity.intent) }
      override fun onNewIntent(intent: Intent?): Boolean { Waiting.fromShare(activityContext.applicationContext, intent); return false }
      override fun onPause(activity: Activity) { Audio.left(); Shield.cover(activity) }
      override fun onResume(activity: Activity) = Audio.back()
    }
  )
}
