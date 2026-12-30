package com.unfoldit.vault

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.provider.DocumentsContract
import expo.modules.kotlin.Promise

/** Saves a text or a file where the user chose. The place is kept here only in memory, is used once, and the content comes only when writing starts. */
internal class SaveCopy {
  private var asking: Promise? = null
  private var place: Uri? = null

  fun choose(activity: Activity, name: String, type: String, promise: Promise) {
    asking?.resolve(false)
    place = null
    asking = promise
    activity.startActivityForResult(Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(type).putExtra(Intent.EXTRA_TITLE, name), REQUEST)
  }

  fun chosen(resultCode: Int, uri: Uri?) {
    val promise = asking ?: return
    asking = null
    place = if (resultCode == Activity.RESULT_OK) uri else null
    promise.resolve(place != null)
  }

  /** "verified" only when the file was read back and is the same. */
  fun write(context: Context, bytes: ByteArray): String {
    val uri = place ?: return "no-place"
    place = null
    try { (context.contentResolver.openOutputStream(uri, "wt") ?: return "failed").use { it.write(bytes); it.flush() } } catch (e: Exception) { return "failed" }
    val back = runCatching { context.contentResolver.openInputStream(uri)!!.use { it.readBytes() } }.getOrNull() ?: return "unverified"
    return if (back.contentEquals(bytes)) "verified" else "unverified"
  }

  /** Android has already made an empty file there. It is taken away again when nothing will be written. */
  fun drop(context: Context) {
    val uri = place ?: return
    place = null
    runCatching { DocumentsContract.deleteDocument(context.contentResolver, uri) }
  }

  companion object { const val REQUEST = 7303 }
}
