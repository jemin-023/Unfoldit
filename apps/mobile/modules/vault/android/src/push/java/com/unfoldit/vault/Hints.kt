package com.unfoldit.vault

import android.content.Context
import com.google.firebase.FirebaseApp
import com.google.firebase.FirebaseOptions
import com.google.firebase.messaging.FirebaseMessaging
import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage
import kotlin.random.Random

/** One common topic for everybody. Started only when checks in the background are on. The address Google gives this phone is never read, kept or sent by us. */
internal object Hints {
  const val AVAILABLE = true
  fun start(context: Context) {
    if (FirebaseApp.getApps(context).isEmpty()) FirebaseApp.initializeApp(context, FirebaseOptions.Builder().setProjectId(BuildConfig.PUSH_PROJECT).setGcmSenderId(BuildConfig.PUSH_SENDER).setApplicationId(BuildConfig.PUSH_APP).setApiKey(BuildConfig.PUSH_KEY).build())
  }
  /** For somebody whose checks were on before this app had push, or whose last try failed. */
  fun atStart(context: Context, on: Boolean) { if (on != context.getSharedPreferences("public-hints", Context.MODE_PRIVATE).getBoolean("on", false)) follow(context, on) }
  /** Firebase remembers a topic it could not join yet and tries again by itself. */
  fun follow(context: Context, on: Boolean) {
    // Never started and not wanted: then it is not started now either.
    val store = context.getSharedPreferences("public-hints", Context.MODE_PRIVATE)
    if (!on && !store.getBoolean("on", false)) return
    try {
      start(context)
      val m = FirebaseMessaging.getInstance()
      for (t in BuildConfig.PUSH_TOPICS.split(' ')) if (on) m.subscribeToTopic(t) else m.unsubscribeFromTopic(t)
      if (!on) m.deleteToken()
      store.edit().putBoolean("on", on).apply()
    } catch (e: Exception) { /* a phone without Google's services: the checks every few hours go on */ }
  }
}

/** A hint says only "look now". Whatever else might be in it is not looked at. */
class HintService : FirebaseMessagingService() {
  override fun onCreate() { Hints.start(applicationContext); super.onCreate() }
  override fun onMessageReceived(message: RemoteMessage) {
    // Not all phones at the same second.
    Checks(applicationContext).soon(if (packageName.endsWith(".selftest")) 0 else Random.nextLong(0, 61))
  }
}
