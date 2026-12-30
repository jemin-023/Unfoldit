package com.unfoldit.vault

import android.content.Context

/** A build without push settings. Nothing of Google's push service is in it. The checks every few hours do the work alone. */
internal object Hints {
  const val AVAILABLE = false
  fun follow(context: Context, on: Boolean) {}
  fun atStart(context: Context, on: Boolean) {}
}
