package com.unfoldit.proof

import android.app.Activity
import android.app.Application
import android.content.ContentProvider
import android.content.ContentValues
import android.database.Cursor
import android.net.Uri
import android.os.Bundle

/** Starts with the process, before any screen or worker, so leaving and returning are always recorded. */
class ProofProvider : ContentProvider() {
  override fun onCreate(): Boolean {
    val app = context!!.applicationContext as Application
    ShareStore.expireLeftovers(app)
    app.registerActivityLifecycleCallbacks(object : Application.ActivityLifecycleCallbacks {
      private var visible = 0
      override fun onActivityStarted(activity: Activity) {
        if (visible++ == 0) {
          TrialStore.markReturned(app)
          ShareStore.verifyCancelled(app)
        }
      }
      override fun onActivityStopped(activity: Activity) {
        if (--visible == 0 && !activity.isChangingConfigurations) TrialStore.markLeft(app)
      }
      override fun onActivityCreated(activity: Activity, state: Bundle?) {}
      override fun onActivityResumed(activity: Activity) {}
      override fun onActivityPaused(activity: Activity) {}
      override fun onActivitySaveInstanceState(activity: Activity, state: Bundle) {}
      override fun onActivityDestroyed(activity: Activity) {}
    })
    return true
  }

  override fun query(uri: Uri, p: Array<String>?, s: String?, a: Array<String>?, o: String?): Cursor? = null
  override fun getType(uri: Uri): String? = null
  override fun insert(uri: Uri, values: ContentValues?): Uri? = null
  override fun delete(uri: Uri, s: String?, a: Array<String>?): Int = 0
  override fun update(uri: Uri, v: ContentValues?, s: String?, a: Array<String>?): Int = 0
}
