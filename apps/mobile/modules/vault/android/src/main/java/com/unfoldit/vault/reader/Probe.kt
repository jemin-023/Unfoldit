package com.unfoldit.vault.reader

import android.app.Application
import android.content.Context
import android.content.pm.PackageManager
import android.os.Build
import android.os.Process
import org.json.JSONObject
import java.io.File
import java.net.InetAddress
import java.net.InetSocketAddress
import java.net.Socket
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.SecretKey

/**
 * The same controls run in the main process (where they must succeed: the positive control) and in the reader process (where they must fail).
 * Each control says "ok" or the exception's class and message. The marker file and key hold made-up content only.
 */
internal object Probe {
  private fun attempt(work: () -> Any?): String = try { "ok" + work()?.let { " $it" }.orEmpty() } catch (e: Throwable) { "${e.javaClass.name}: ${e.message?.take(160)}" }

  fun run(c: Context, markerPath: String, keyAlias: String): JSONObject {
    val r = JSONObject()
    r.put("process", if (Build.VERSION.SDK_INT >= 28) Application.getProcessName() else "").put("uid", Process.myUid()).put("pid", Process.myPid()).put("isolated", Process.isIsolated())
    r.put("internetPermission", if (c.checkSelfPermission(android.Manifest.permission.INTERNET) == PackageManager.PERMISSION_GRANTED) "granted" else "denied")
    // 1.1.1.1 port 443: only the connection is tried, nothing is sent.
    r.put("socket", attempt { Socket().use { it.connect(InetSocketAddress("1.1.1.1", 443), 4000) } })
    r.put("dns", attempt { InetAddress.getByName("example.com").hostAddress?.let { "resolved" } })
    r.put("readMarker", attempt { File(markerPath).readText().length.let { "$it chars" } })
    r.put("listFilesDir", attempt { c.filesDir.listFiles()!!.size.let { "$it entries" } })
    r.put("writeFilesDir", attempt { File(c.filesDir, "probe-write.tmp").also { it.writeText("x") }.delete() })
    r.put("keyStore", attempt {
      val ks = KeyStore.getInstance("AndroidKeyStore"); ks.load(null)
      val key = ks.getKey(keyAlias, null) as SecretKey
      Cipher.getInstance("AES/GCM/NoPadding").also { it.init(Cipher.ENCRYPT_MODE, key) }.javaClass.simpleName
    })
    return r
  }
}
