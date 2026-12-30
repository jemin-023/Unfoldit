package com.unfoldit.vault

import android.content.Context
import android.content.pm.PackageManager
import android.util.Base64
import java.io.ByteArrayOutputStream
import java.io.IOException
import java.net.HttpURLConnection
import java.net.Proxy
import java.net.URL
import java.security.KeyFactory
import java.security.MessageDigest
import java.security.Signature
import java.security.spec.X509EncodedKeySpec

/**
 * The only requests this app makes by itself, apart from a backup that the user turned on (Backup.kt): public updates, releases, the signed list of them and the public directory.
 * The address is fixed when the app is built: this phone's own loopback address for the USB cable, or an https one. Nothing says who asks.
 */
internal object PublicFeed {
  private const val CABLE = "http://127.0.0.1:8765"
  private val WEB = Regex("https://[a-z0-9-]+(\\.[a-z0-9-]+)+")
  /** The public halves of the signing keys. The second is a spare for the day the first must be withdrawn. */
  private val KEYS = mapOf(
    "k1" to "MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEBRYZMiSbK7N8ElRvFz+oh5FTadGCb6SiRfvE1/lLsZ9gV+xOuSYhVfPMBWYFdPfrJj5I5KtWYComF7eRyBT74g==",
    "k2" to "MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEEqu3fU8jwja/S9GUSl+vlTlEOpNwnQDCI44w+NORn0i16RnuhVmas3G4XdvbqqOnAI4KFyD565gej15sjbuLSw==",
  )
  private const val LIMIT = 400_000
  private val PATHS = listOf(Regex("/v1/bundles/[a-z0-9-]{1,40}/events\\?after=\\d{1,9}&limit=\\d{1,2}"), Regex("/v1/releases/[a-z0-9][a-z0-9.-]{0,79}"),
    Regex("/v1/bundles/[a-z0-9-]{1,40}/manifest"), Regex("/v1/directories/[0-9a-f]{64}"))

  internal fun host(context: Context): String {
    val set = context.packageManager.getApplicationInfo(context.packageName, PackageManager.GET_META_DATA).metaData?.getString("com.unfoldit.FEED_HOST") ?: CABLE
    require(set == CABLE || WEB.matches(set)) { "not an allowed address" }
    return set
  }

  fun verify(key: String, text: String, signature: String): Boolean {
    val public = KEYS[key] ?: return false
    return try {
      Signature.getInstance("SHA256withECDSA").run {
        initVerify(KeyFactory.getInstance("EC").generatePublic(X509EncodedKeySpec(Base64.decode(public, Base64.DEFAULT))))
        update(text.toByteArray())
        verify(Base64.decode(signature, Base64.DEFAULT))
      }
    } catch (e: Exception) { false }
  }

  fun get(context: Context, path: String): String {
    require(PATHS.any { it.matches(path) }) { "not a public path" }
    val c = URL(host(context) + path).openConnection(Proxy.NO_PROXY) as HttpURLConnection
    try {
      c.instanceFollowRedirects = false
      c.useCaches = false
      c.connectTimeout = 8000
      c.readTimeout = 10_000
      c.setRequestProperty("User-Agent", "UnfoldIt")
      c.setRequestProperty("Accept", "application/json")
      if (c.responseCode == 429) throw TooMany(c.getHeaderField("Retry-After")?.toLongOrNull() ?: 600)
      if (c.responseCode != 200) throw IOException("status ${c.responseCode}")
      val out = ByteArrayOutputStream()
      c.inputStream.use { input ->
        val part = ByteArray(16_384)
        while (true) { val n = input.read(part); if (n < 0) break; if (out.size() + n > LIMIT) throw IOException("too large"); out.write(part, 0, n) }
      }
      return out.toString("UTF-8")
    } finally { c.disconnect() }
  }

  fun sha256(bytes: ByteArray): String = MessageDigest.getInstance("SHA-256").digest(bytes).joinToString("") { "%02x".format(it) }
}
