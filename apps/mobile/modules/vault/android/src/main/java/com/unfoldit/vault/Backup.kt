package com.unfoldit.vault

import android.content.Context
import android.os.Build
import android.util.Base64
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.Proxy
import java.net.URL
import java.security.GeneralSecurityException
import javax.crypto.Cipher
import javax.crypto.Mac
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec
import javax.crypto.spec.SecretKeySpec

private fun b64(b: ByteArray) = Base64.encodeToString(b, Base64.NO_WRAP)
private fun unb64(s: String) = Base64.decode(s, Base64.NO_WRAP)

/**
 * What a backup looks like outside the app. One code gives two values that say nothing about each other: one signs in, one opens the backup key.
 * Every object has a key of its own and is bound to its kind and name, so none can stand in for another. The same is written in backup-tools.ts, and fixed values compare the two.
 */
internal object BackupSeal {
  private const val SIGN_IN = "unfoldit/backup-signin/v1"
  private const val RECOVERY = "unfoldit/backup-recovery/v1"
  private const val TOKEN = "unfoldit/backup-token/v1"
  private val MAGIC = "UFB1".toByteArray()
  private val NONE = ByteArray(0)

  private fun cipher(mode: Int, key: SecretKey, iv: ByteArray, label: String) = Cipher.getInstance("AES/GCM/NoPadding").apply { init(mode, key, GCMParameterSpec(128, iv)); updateAAD(label.toByteArray()) }
  private fun aes(secret: ByteArray, salt: ByteArray, info: String) = SecretKeySpec(Hkdf.derive(secret, salt, info.toByteArray(), 32), "AES")

  fun signIn(code: ByteArray) = Hkdf.derive(code, NONE, SIGN_IN.toByteArray(), 32).hex()
  fun token(key: ByteArray, id: String) = Mac.getInstance("HmacSHA256").run { init(SecretKeySpec(Hkdf.derive(key, NONE, TOKEN.toByteArray(), 32), "HmacSHA256")); doFinal(id.toByteArray()).hex() }

  fun envelope(code: ByteArray, id: String, key: ByteArray): String {
    val iv = random(12)
    return JSONObject().put("format", 1).put("backupId", id).put("iv", b64(iv)).put("key", b64(cipher(Cipher.ENCRYPT_MODE, aes(code, id.toByteArray(), RECOVERY), iv, "unfoldit-backup|1|$id|envelope").doFinal(key))).toString()
  }
  /** The backup's ID and its key. Null when the code is another one or a bit is different. */
  fun openEnvelope(code: ByteArray, text: String): Pair<String, ByteArray>? = try {
    val e = JSONObject(text); val id = e.getString("backupId")
    require(e.getInt("format") == 1)
    id to cipher(Cipher.DECRYPT_MODE, aes(code, id.toByteArray(), RECOVERY), unb64(e.getString("iv")), "unfoldit-backup|1|$id|envelope").doFinal(unb64(e.getString("key"))).also { require(it.size == 32) }
  } catch (_: Exception) { null }

  fun close(key: ByteArray, id: String, kind: String, name: String, plain: ByteArray): ByteArray {
    val salt = random(16); val iv = random(12)
    return MAGIC + salt + iv + cipher(Cipher.ENCRYPT_MODE, aes(key, salt, "object|$kind|$name"), iv, "unfoldit-backup|1|$id|$kind|$name").doFinal(plain)
  }
  fun open(key: ByteArray, id: String, kind: String, name: String, b: ByteArray): ByteArray? {
    if (b.size < 48 || !b.copyOf(4).contentEquals(MAGIC)) return null
    return try { cipher(Cipher.DECRYPT_MODE, aes(key, b.copyOfRange(4, 20), "object|$kind|$name"), b.copyOfRange(20, 32), "unfoldit-backup|1|$id|$kind|$name").doFinal(b, 32, b.size - 32) } catch (_: GeneralSecurityException) { null }
  }
}

/** The backup key of this phone and what signs the phone in, sealed under the key of the user's files. So both can be read only while the vault is open. */
internal class BackupKey(private val folder: File, private val vault: () -> ByteArray) {
  class Kept(val id: String, val key: ByteArray, val token: String)
  private val file = File(folder, "backup.key")
  private val label = "backup-key".toByteArray()
  private var made: ByteArray? = null
  private var waiting: Pair<String, ByteArray>? = null

  val on get() = file.exists()
  private fun wrap(salt: ByteArray) = SecretKeySpec(Hkdf.derive(vault(), salt, "unfoldit/backup-local/v1".toByteArray(), 32), "AES")

  fun kept(): Kept? {
    if (!file.exists()) return null
    val e = JSONObject(file.readText())
    val plain = Seal.openOrNull(wrap(unb64(e.getString("salt"))), Sealed(unb64(e.getString("iv")), unb64(e.getString("body"))), label) ?: throw Failed("invalid-state")
    return JSONObject(String(plain)).let { Kept(it.getString("id"), unb64(it.getString("key")), it.getString("token")) }
  }
  private fun now(): Pair<String, ByteArray> = kept()?.let { it.id to it.key } ?: waiting ?: throw Failed("invalid-state")

  @Synchronized fun prepare(): String { check(!on); val code = random(RecoveryCode.BYTES); made = code; waiting = random(16).hex() to random(32); return RecoveryCode.show(code) }
  @Synchronized fun confirm(typed: String): Map<String, String>? {
    val code = made ?: throw Failed("invalid-state"); val (id, key) = waiting ?: throw Failed("invalid-state")
    if (RecoveryCode.read(typed)?.contentEquals(code) != true) return null
    return mapOf("auth" to BackupSeal.signIn(code), "envelope" to BackupSeal.envelope(code, id, key))
  }
  @Synchronized fun recover(typed: String, envelope: String): Boolean { waiting = RecoveryCode.read(typed)?.let { BackupSeal.openEnvelope(it, envelope) }; return waiting != null }
  fun proves(typed: String, envelope: String) = RecoveryCode.read(typed)?.let { BackupSeal.openEnvelope(it, envelope) }?.second?.contentEquals(now().second) == true
  @Synchronized fun keep(token: String) {
    val (id, key) = waiting ?: throw Failed("invalid-state"); val salt = random(16)
    val s = Seal.close(wrap(salt), JSONObject().put("id", id).put("key", b64(key)).put("token", token).toString().toByteArray(), label)
    folder.mkdirs(); val next = File(folder, "backup.new")
    FileOutputStream(next).use { it.write(JSONObject().put("salt", b64(salt)).put("iv", b64(s.iv)).put("body", b64(s.body)).toString().toByteArray()); it.fd.sync() }
    check(next.renameTo(file)); drop()
  }
  fun seal(kind: String, name: String, plain: ByteArray) = now().let { (id, key) -> BackupSeal.close(key, id, kind, name, plain) }
  fun open(kind: String, name: String, body: ByteArray) = now().let { (id, key) -> BackupSeal.open(key, id, kind, name, body) }
  fun token(id: String) = BackupSeal.token(now().second, id)
  /** Leaves an unfinished set-up. */
  @Synchronized fun drop() { made?.fill(0); made = null; waiting = null }
  @Synchronized fun forget() { drop(); File(folder, "backup.new").delete(); file.delete() }
}

/** The requests of a backup, to the address that was fixed when the app was built, and to these paths only. */
internal object BackupNet {
  private val ALLOWED = mapOf(
    "GET" to Regex("/v1/backup/(state|objects/[0-9a-f]{64})"), "PUT" to Regex("/v1/backup/objects/[0-9a-f]{64}"),
    "POST" to Regex("/v1/backup/(accounts|signin|label|missing|commit|deletions)"), "DELETE" to Regex("/v1/backup/(account|devices/(me|[0-9a-f]{32}))"))
  private const val LIMIT = 31 * 1024 * 1024

  fun call(context: Context, method: String, path: String, body: ByteArray?, json: Boolean, token: String?, auth: String?): Pair<Int, ByteArray> {
    require(ALLOWED[method]?.matches(path) == true) { "not a path of the backup" }
    val c = URL(PublicFeed.host(context) + path).openConnection(Proxy.NO_PROXY) as HttpURLConnection
    try {
      c.requestMethod = method; c.instanceFollowRedirects = false; c.useCaches = false; c.connectTimeout = 10_000; c.readTimeout = 60_000
      c.setRequestProperty("User-Agent", "UnfoldIt")
      if (token != null) c.setRequestProperty("Authorization", "Bearer $token")
      if (auth != null) c.setRequestProperty("X-Backup-Auth", auth)
      if (body != null) {
        c.doOutput = true; c.setFixedLengthStreamingMode(body.size); c.setRequestProperty("Content-Type", if (json) "application/json" else "application/octet-stream")
        c.outputStream.use { it.write(body) }
      }
      val status = c.responseCode
      return status to ((if (status < 400) c.inputStream else c.errorStream)?.use { SealedFiles.readAll(it, LIMIT) } ?: ByteArray(0))
    } finally { c.disconnect() }
  }
}

/** Backups, for backup.ts. The key and the token never leave this side. */
class BackupModule : Module() {
  private val context: Context get() = appContext.reactContext?.applicationContext ?: throw Exceptions.ReactContextLost()
  private val key by lazy { BackupKey(File(context.noBackupFilesDir, "vault-backup")) { FileKey.get() } }
  private suspend fun <T> io(work: () -> T): T = withContext(Dispatchers.IO) { work() }
  private fun size(f: File): Long = f.walkBottomUp().filter { it.isFile }.sumOf { it.length() }

  override fun definition() = ModuleDefinition {
    Name("Backup")
    Function("on") { key.on }
    AsyncFunction("prepare") Coroutine { -> io { key.prepare() } }
    AsyncFunction("confirm") Coroutine { code: String -> io { key.confirm(code) } }
    AsyncFunction("signIn") Coroutine { code: String -> io { RecoveryCode.read(code)?.let(BackupSeal::signIn) } }
    AsyncFunction("recover") Coroutine { code: String, envelope: String -> io { key.recover(code, envelope) } }
    AsyncFunction("proves") Coroutine { code: String, envelope: String -> io { key.proves(code, envelope) } }
    AsyncFunction("keep") Coroutine { token: String -> io { key.keep(token) } }
    AsyncFunction("seal") Coroutine { kind: String, name: String, bytes: ByteArray -> io { key.seal(kind, name, bytes).let { mapOf("bytes" to it, "sha256" to SealedFiles.sha256(it)) } } }
    AsyncFunction("open") Coroutine { kind: String, name: String, bytes: ByteArray -> io { mapOf("bytes" to key.open(kind, name, bytes)) } }
    AsyncFunction("token") Coroutine { id: String -> io { key.token(id) } }
    Function("drop") { key.drop() }
    AsyncFunction("forget") Coroutine { -> io { key.forget() } }

    AsyncFunction("callText") Coroutine { method: String, path: String, body: String?, auth: String? -> io { BackupNet.call(context, method, path, body?.toByteArray(), true, key.kept()?.token, auth).let { mapOf("status" to it.first, "body" to it.second) } } }
    AsyncFunction("callBytes") Coroutine { path: String, body: ByteArray -> io { BackupNet.call(context, "PUT", path, body, false, key.kept()?.token, null).let { mapOf("status" to it.first, "body" to it.second) } } }

    /** The user's own files, opened for the backup or put back from one. A file that is there already and is the same stays. */
    AsyncFunction("readFile") Coroutine { id: String -> io { Papers.files(context).read(FileKey.get(), id) } }
    AsyncFunction("writeFile") Coroutine { id: String, bytes: ByteArray ->
      io {
        val f = Papers.files(context); val k = FileKey.get()
        if (id in f.names()) { if (runCatching { f.read(k, id) }.getOrNull()?.contentEquals(bytes) == true) return@io; f.remove(id) }
        f.write(k, id, bytes)
      }
    }
    Function("phoneName") { listOf(Build.MANUFACTURER.replaceFirstChar { it.uppercase() }, Build.MODEL).joinToString(" ") }
    /** What takes up space, in bytes. */
    Function("storage") {
      val dir = context.noBackupFilesDir; val db = File(context.filesDir, "SQLite").listFiles().orEmpty()
      fun of(name: String) = db.filter { it.name == name || it.name.startsWith("$name-") }.sumOf { it.length() }.toDouble()
      mapOf("cases" to of("vault.db"), "originals" to size(File(dir, "papers")).toDouble(), "sources" to of("public.db"), "temporary" to (size(File(dir, "waiting")) + size(context.cacheDir)).toDouble(), "free" to context.filesDir.usableSpace.toDouble())
    }
  }
}
