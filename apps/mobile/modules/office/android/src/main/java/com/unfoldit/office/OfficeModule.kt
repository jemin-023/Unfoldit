package com.unfoldit.office

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.provider.OpenableColumns
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.ByteArrayOutputStream

/** Picks Word, Excel and PowerPoint files, unpacks them in memory, and packs a changed copy. Macros are never run and no link in a file is ever opened. */
class OfficeModule : Module() {
  private val context: Context get() = appContext.reactContext?.applicationContext ?: throw Exceptions.ReactContextLost()
  private var asking: Promise? = null
  /** Only where the chosen file is. Its content is read when the app is open again, because Android's window may have locked it. */
  private var chosen: Uri? = null

  private fun <T> answer(work: () -> T): Map<String, Any?> = try { mapOf("ok" to true, "value" to work()) } catch (e: Refused) { mapOf("ok" to false, "failure" to e.reason) } catch (e: OutOfMemoryError) { mapOf("ok" to false, "failure" to "too-large") } catch (e: Exception) { mapOf("ok" to false, "failure" to "unreadable") }

  private fun nameOf(uri: Uri): String = runCatching { context.contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use { if (it.moveToFirst()) it.getString(0) else null } }.getOrNull().orEmpty()
  private fun read(uri: Uri): ByteArray = (context.contentResolver.openInputStream(uri) ?: throw Refused("unreadable")).use { input ->
    val out = ByteArrayOutputStream(); val buffer = ByteArray(1 shl 16)
    while (true) { val n = input.read(buffer); if (n < 0) break; out.write(buffer, 0, n); if (out.size() > Pack.MAX_FILE) throw Refused("too-large") }
    if (out.size() == 0) throw Refused("empty")
    out.toByteArray()
  }

  override fun definition() = ModuleDefinition {
    Name("Office")
    /** Android's own window for choosing a file. False when it was closed without one. */
    AsyncFunction("pick") { promise: Promise ->
      asking?.resolve(false); chosen = null; asking = promise
      // Many apps give Office files a wrong type, so every file can be chosen, and what is inside decides.
      (appContext.currentActivity ?: throw Exceptions.MissingActivity()).startActivityForResult(Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*").putExtra(Intent.EXTRA_MIME_TYPES, TYPES), REQUEST)
    }
    OnActivityResult { _, r ->
      if (r.requestCode == REQUEST) { chosen = if (r.resultCode == Activity.RESULT_OK) r.data?.data else null; asking?.resolve(chosen != null); asking = null }
    }
    Function("waiting") { chosen != null }
    Function("chosenName") { chosen?.let { nameOf(it) } ?: "" }
    /** The bytes of the chosen file, once. */
    AsyncFunction("take") { -> answer { val uri = chosen ?: throw Refused("unreadable"); chosen = null; read(uri) } }
    Function("drop") { chosen = null }
    AsyncFunction("unpack") { bytes: ByteArray -> answer { Pack(bytes).content() } }
    AsyncFunction("repack") { bytes: ByteArray, xml: Map<String, String> -> answer { Pack(bytes).with(xml) } }
  }
  private companion object {
    const val REQUEST = 7306
    val TYPES = arrayOf("application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "application/vnd.openxmlformats-officedocument.presentationml.presentation", "application/vnd.ms-word.document.macroenabled.12", "application/vnd.ms-excel.sheet.macroenabled.12", "application/msword", "application/vnd.ms-excel", "application/vnd.ms-powerpoint", "application/zip", "application/octet-stream")
  }
}
