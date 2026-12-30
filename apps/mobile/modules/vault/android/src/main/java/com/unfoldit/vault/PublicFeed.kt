package com.unfoldit.vault

import java.io.ByteArrayOutputStream
import java.io.IOException
import java.net.HttpURLConnection
import java.net.Proxy
import java.net.URL
import java.security.MessageDigest

/** The only request this app makes by itself: a public update or release, from the test publisher on this phone's own loopback address. */
internal object PublicFeed {
  private const val HOST = "http://127.0.0.1:8765"
  private const val LIMIT = 400_000
  private val PATHS = listOf(Regex("/v1/bundles/[a-z0-9-]{1,40}/events\\?after=\\d{1,9}&limit=\\d{1,2}"), Regex("/v1/releases/[a-z0-9][a-z0-9.-]{0,79}"))

  fun get(path: String): String {
    require(PATHS.any { it.matches(path) }) { "not a public path" }
    val c = URL(HOST + path).openConnection(Proxy.NO_PROXY) as HttpURLConnection
    try {
      c.instanceFollowRedirects = false
      c.useCaches = false
      c.connectTimeout = 4000
      c.readTimeout = 6000
      c.setRequestProperty("User-Agent", "UnfoldIt")
      c.setRequestProperty("Accept", "application/json")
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
