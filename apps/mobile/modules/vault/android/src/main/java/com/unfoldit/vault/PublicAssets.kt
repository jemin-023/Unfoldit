package com.unfoldit.vault

import android.content.ContentProvider
import android.content.ContentValues
import android.content.Context
import android.database.Cursor
import android.database.MatrixCursor
import android.net.Uri
import android.os.ParcelFileDescriptor
import android.provider.OpenableColumns
import java.io.FileNotFoundException

/**
 * Hands the public notices that are packed into the app to the email app the user chose, as a stream.
 * It serves these three names and nothing else: no file of the app, nothing from the vault, and no copy is written.
 */
class PublicAssets : ContentProvider() {
  companion object {
    private val FILES = mapOf(
      "du-2026-11-16" to ("2026-11-16_extension.pdf" to "2026-11-16 notice.pdf"),
      "du-2026-11-27" to ("2026-11-27_extension.pdf" to "2026-11-27 notice.pdf"),
      "du-2026-12-15" to ("2026-12-15_extension.pdf" to "2026-12-15 notice.pdf"),
    )
    fun uri(context: Context, id: String): Uri {
      require(id in FILES) { "not a public notice" }
      return Uri.Builder().scheme("content").authority("${context.packageName}.public").appendPath(id).build()
    }
    /** For the self-test: what an email app would be given is the packed file, byte for byte. */
    fun check(context: Context): String = runCatching {
      FILES.forEach { (id, file) ->
        val packed = context.assets.open(file.first).use { it.readBytes() }
        val given = context.contentResolver.openInputStream(uri(context, id))!!.use { it.readBytes() }
        check(packed.contentEquals(given)) { "$id differs" }
      }
    }.fold({ "ok" }, { "FAIL ${it.javaClass.simpleName}: ${it.message}" })
  }

  private fun file(uri: Uri) = uri.pathSegments.singleOrNull()?.let { FILES[it] } ?: throw FileNotFoundException("not a public notice")

  override fun onCreate() = true
  override fun getType(uri: Uri) = "application/pdf"
  override fun query(uri: Uri, projection: Array<out String>?, selection: String?, selectionArgs: Array<out String>?, sortOrder: String?): Cursor {
    val (asset, name) = file(uri)
    val columns = projection ?: arrayOf(OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE)
    val size = context!!.assets.open(asset).use { it.readBytes().size }
    return MatrixCursor(columns).apply { addRow(columns.map { if (it == OpenableColumns.DISPLAY_NAME) name else if (it == OpenableColumns.SIZE) size else null }.toTypedArray()) }
  }
  override fun openFile(uri: Uri, mode: String): ParcelFileDescriptor {
    if (mode != "r") throw FileNotFoundException("read only")
    val (asset, _) = file(uri)
    return openPipeHelper(uri, "application/pdf", null, asset) { out, _, _, _, name ->
      // The reader may close early. That is its business.
      runCatching { ParcelFileDescriptor.AutoCloseOutputStream(out).use { to -> context!!.assets.open(name!!).use { it.copyTo(to) } } }
    }
  }
  override fun insert(uri: Uri, values: ContentValues?): Uri? = null
  override fun update(uri: Uri, values: ContentValues?, selection: String?, selectionArgs: Array<out String>?) = 0
  override fun delete(uri: Uri, selection: String?, selectionArgs: Array<out String>?) = 0
}
