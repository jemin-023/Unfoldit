package com.unfoldit.proof

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.os.Bundle
import expo.modules.core.interfaces.Package
import expo.modules.core.interfaces.ReactActivityLifecycleListener

/** Expo autolinking only finds this class because the file name ends in Package.kt. */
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
