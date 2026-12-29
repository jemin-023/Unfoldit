package com.unfoldit.vault

import android.app.Activity
import android.app.KeyguardManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.hardware.biometrics.BiometricManager.Authenticators
import android.hardware.biometrics.BiometricPrompt
import android.graphics.Color
import android.os.Build
import android.os.CancellationSignal
import android.view.View
import android.view.ViewGroup
import android.view.WindowManager
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withContext
import javax.crypto.Cipher
import kotlin.coroutines.resume
import kotlin.coroutines.resumeWithException

/** Android's own unlock window: a strong fingerprint or face, or the phone's PIN, pattern or password. */
internal class SystemPrompt(private val activity: () -> Activity?, private val words: () -> Pair<String, String>, private val used: (String) -> Unit) : Prompt {
  override suspend fun unlock(cipher: Cipher): Cipher {
    if (Build.VERSION.SDK_INT < 30) throw Failed("unavailable")
    val screen = activity() ?: throw Failed("unavailable")
    if (!screen.getSystemService(KeyguardManager::class.java).isDeviceSecure) throw Failed("unavailable")
    return withContext(Dispatchers.Main) {
      suspendCancellableCoroutine { done ->
        val cancel = CancellationSignal()
        done.invokeOnCancellation { cancel.cancel() }
        val (title, detail) = words()
        val window = BiometricPrompt.Builder(screen).setTitle(title).setSubtitle(detail)
          .setAllowedAuthenticators(Authenticators.BIOMETRIC_STRONG or Authenticators.DEVICE_CREDENTIAL).build()
        try {
          window.authenticate(BiometricPrompt.CryptoObject(cipher), cancel, screen.mainExecutor, object : BiometricPrompt.AuthenticationCallback() {
            override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) {
              if (!done.isActive) return
              used(if (result.authenticationType == BiometricPrompt.AUTHENTICATION_RESULT_TYPE_BIOMETRIC) "biometric" else "credential")
              val ready = result.cryptoObject?.cipher
              if (ready != null) done.resume(ready) else done.resumeWithException(Failed("unavailable"))
            }
            override fun onAuthenticationError(code: Int, message: CharSequence) {
              if (!done.isActive) return
              val left = code == BiometricPrompt.BIOMETRIC_ERROR_USER_CANCELED || code == BiometricPrompt.BIOMETRIC_ERROR_CANCELED || code == BiometricPrompt.BIOMETRIC_ERROR_TIMEOUT
              done.resumeWithException(Failed(if (left) "cancelled" else "unavailable"))
            }
          })
        } catch (_: RuntimeException) { if (done.isActive) done.resumeWithException(Failed("unavailable")) }
      }
    }
  }
}

/** What other apps, screenshots and the recent-apps view may see. */
internal object Shield {
  /** The recent-apps picture is always hidden. Older phones can only do that by blocking screenshots too. */
  fun start(a: Activity) { if (Build.VERSION.SDK_INT >= 33) a.setRecentsScreenshotEnabled(false) else secure(a, true) }

  private var cover: View? = null
  /**
   * An empty sheet over the whole app from the moment it leaves the front. The JavaScript side takes it off, and only after it has
   * checked the lock. If that side is still busy with a long text, the sheet simply stays, so an old screen is never seen.
   */
  fun cover(a: Activity) {
    if (cover?.isAttachedToWindow == true) return
    cover = View(a).apply { setBackgroundColor(Color.rgb(0xEF, 0xF4, 0xF7)); isClickable = true; importantForAccessibility = View.IMPORTANT_FOR_ACCESSIBILITY_NO }
      .also { a.addContentView(it, ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)) }
  }
  fun uncover(a: Activity) = a.runOnUiThread { (cover?.parent as? ViewGroup)?.removeView(cover); cover = null }

  fun secure(a: Activity, on: Boolean) = a.runOnUiThread {
    if (on || Build.VERSION.SDK_INT < 33) a.window.setFlags(WindowManager.LayoutParams.FLAG_SECURE, WindowManager.LayoutParams.FLAG_SECURE)
    else a.window.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)
  }
}

/** Says when the screen goes off. The vault locks then, without waiting for the phone's own lock delay. */
internal class LockWatch(private val context: Context, private val onLocked: () -> Unit) {
  private val receiver = object : BroadcastReceiver() { override fun onReceive(c: Context, i: Intent) = onLocked() }
  fun start() { context.registerReceiver(receiver, IntentFilter(Intent.ACTION_SCREEN_OFF)) }
  fun stop() { runCatching { context.unregisterReceiver(receiver) } }
}
