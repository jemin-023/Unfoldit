package com.unfoldit.vault

import android.content.Context
import androidx.work.BackoffPolicy
import androidx.work.Constraints
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.ExistingWorkPolicy
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequest
import androidx.work.PeriodicWorkRequest
import androidx.work.WorkManager
import androidx.work.Worker
import androidx.work.WorkerParameters
import org.json.JSONObject
import java.io.File
import java.time.Instant
import java.util.concurrent.TimeUnit

/** The server's own word that something is wrong with what it sent, or with who sent it. Never kept, and never tried again at once. */
internal class NotTrusted(why: String) : Exception(why)
/** The server asked for a pause. */
internal class TooMany(val seconds: Long) : java.io.IOException("status 429")

/** One look at one public list. The checks here are enough to say "Updates available". The full check is made by the app, once, when it is open. */
internal object FeedCheck {
  private const val PAGE = 20
  class Found(val answers: Map<String, String>, val seq: Int, val more: Boolean)

  /** Null when the list is the one the phone has. Nothing is written here. */
  fun look(bundle: String, held: Held, now: Instant, get: (String) -> String, verify: (String, String, String) -> Boolean): Found? {
    val answers = linkedMapOf<String, String>()
    var size = 0
    fun ask(path: String): String = answers.getOrPut(path) { get(path).also { size += it.length; if (size > Inbox.LIMIT) throw NotTrusted("too large") } }
    val list = ask("/v1/bundles/$bundle/manifest")
    val m = try {
      val signed = JSONObject(list)
      val key = signed.getString("key")
      val text = signed.getString("text")
      if (key in held.revoked || !verify(key, text, signed.getString("signature"))) throw NotTrusted("signature")
      JSONObject(text).also { t -> t.getJSONArray("revokedKeys").let { a -> if ((0 until a.length()).any { a.getString(it) == key }) throw NotTrusted("withdrawn key") } }
    } catch (e: org.json.JSONException) { throw NotTrusted("not a list") }
    if (m.getString("bundle") != bundle) throw NotTrusted("another list")
    val made = Instant.parse(m.getString("made"))
    val seq = m.getInt("seq")
    if (!Instant.parse(m.getString("expires")).isAfter(now)) throw java.io.IOException("expired")
    if (seq < held.seq || (held.made.isNotEmpty() && made.isBefore(Instant.parse(held.made)))) throw NotTrusted("older than what is here")
    if (seq == held.seq && m.getString("made") == held.made) return null
    // Older updates may no longer be offered. The app notes the hole; here only the way to the first one matters.
    val first = m.optInt("first", 1)
    if (first < 1 || first > seq + 1) throw NotTrusted("not a list")
    var at = maxOf(held.seq, first - 1)
    while (at < seq) {
      val events = JSONObject(ask("/v1/bundles/$bundle/events?after=$at&limit=$PAGE")).getJSONArray("events")
      val before = at
      for (i in 0 until events.length()) {
        val e = events.getJSONObject(i)
        if (e.getInt("seq") > seq) break
        if (e.getInt("seq") != at + 1) throw NotTrusted("gap")
        val body = ask("/v1/releases/${e.getString("release")}").toByteArray()
        if (body.size != e.getInt("bytes") || PublicFeed.sha256(body) != e.getString("digest")) throw NotTrusted("digest")
        at++
      }
      if (at == before) throw NotTrusted("gap")
    }
    val directory = m.getString("directory")
    if (PublicFeed.sha256(ask("/v1/directories/$directory").toByteArray()) != directory) throw NotTrusted("digest")
    return Found(answers, seq, seq > held.seq)
  }
}

/** Settings and times of the background check. Nothing here says anything about the user's papers. */
internal class Checks(private val context: Context) {
  private val store = context.getSharedPreferences("public-updates", Context.MODE_PRIVATE)
  val inbox = Inbox(File(context.noBackupFilesDir, "public-inbox"))
  val decided get() = store.contains("on")
  val on get() = store.getBoolean("on", false)
  val unmeteredOnly get() = store.getBoolean("unmetered", false)
  val bundles: List<String> get() = store.getString("bundles", "")!!.split(' ').filter(Inbox.BUNDLE::matches)
  val words get() = store.getString("words", null) ?: "Updates available to check."
  val announced get() = store.getInt("announced", 0)
  var askedNotice get() = store.getBoolean("asked-notice", false); set(v) = store.edit().putBoolean("asked-notice", v).apply()
  var notBefore get() = store.getLong("not-before", 0); set(v) = store.edit().putLong("not-before", v).apply()

  fun set(on: Boolean, unmeteredOnly: Boolean, bundles: List<String>, words: String) {
    require(bundles.isNotEmpty() && bundles.all(Inbox.BUNDLE::matches)) { "not a list name" }
    store.edit().putBoolean("on", on).putBoolean("unmetered", unmeteredOnly).putString("bundles", bundles.joinToString(" ")).putString("words", words.take(120)).commit()
    val work = WorkManager.getInstance(context)
    Hints.follow(context, on)
    if (!on) { work.cancelUniqueWork(EVERY); work.cancelUniqueWork(SOON); UpdateNotice.remove(context); inbox.clearAll(); return }
    work.enqueueUniquePeriodicWork(EVERY, ExistingPeriodicWorkPolicy.UPDATE, PeriodicWorkRequest.Builder(FeedWorker::class.java, 6, TimeUnit.HOURS)
      .setConstraints(needs()).setBackoffCriteria(BackoffPolicy.EXPONENTIAL, 10, TimeUnit.MINUTES).build())
  }
  /** Which lists, without deciding anything about checks in the background. */
  fun listenTo(bundles: List<String>) {
    require(bundles.isNotEmpty() && bundles.all(Inbox.BUNDLE::matches)) { "not a list name" }
    store.edit().putString("bundles", bundles.joinToString(" ")).commit()
  }
  private fun needs() = Constraints.Builder().setRequiredNetworkType(if (unmeteredOnly) NetworkType.UNMETERED else NetworkType.CONNECTED).build()
  fun soon(seconds: Long) {
    if (!on) return
    WorkManager.getInstance(context).enqueueUniqueWork(SOON, ExistingWorkPolicy.REPLACE, OneTimeWorkRequest.Builder(FeedWorker::class.java)
      .setConstraints(needs()).setInitialDelay(seconds.coerceIn(0, 3600), TimeUnit.SECONDS).setBackoffCriteria(BackoffPolicy.EXPONENTIAL, 1, TimeUnit.MINUTES).build())
  }

  fun held(bundle: String) = Held.read(store.getString("held.$bundle", null))
  fun note(bundle: String, h: Held) { require(Inbox.BUNDLE.matches(bundle)); store.edit().putString("held.$bundle", h.text()).apply { if (h.seq == 0) remove("told.$bundle") }.apply() }
  /** Every new number is announced once, however often it is seen again. */
  fun announce(bundle: String, seq: Int): Boolean {
    if (seq <= store.getInt("told.$bundle", 0)) return false
    store.edit().putInt("told.$bundle", seq).putInt("announced", announced + 1).commit()
    return true
  }
  fun looked(result: String) { store.edit().putString("look", JSONObject().put("at", Instant.now().toString()).put("result", result).toString()).apply() }
  fun lastLook(): Map<String, String>? = store.getString("look", null)?.let { t -> JSONObject(t).let { mapOf("at" to it.getString("at"), "result" to it.getString("result")) } }
  /** For "Delete everything": also the choice itself. */
  fun forget() { set(false, false, listOf("none"), ""); store.edit().clear().commit() }

  companion object { const val EVERY = "public-updates"; const val SOON = "public-look" }
}

class FeedWorker(context: Context, params: WorkerParameters) : Worker(context, params) {
  override fun doWork(): Result = synchronized(LOCK) {
    val checks = Checks(applicationContext)
    if (!checks.on) return Result.success()
    if (System.currentTimeMillis() < checks.notBefore) return again()
    var result = "nothing-new"
    var retry = false
    for (bundle in checks.bundles) {
      try {
        val found = FeedCheck.look(bundle, checks.held(bundle), Instant.now(), { PublicFeed.get(applicationContext, it) }, PublicFeed::verify) ?: continue
        checks.inbox.write(bundle, found.answers)
        if (found.more) {
          result = "new"
          if (checks.announce(bundle, found.seq)) UpdateNotice.show(applicationContext, checks.words)
        }
        arrived?.invoke()
      } catch (e: NotTrusted) { result = "refused" }
      catch (e: Exception) {
        if (e is TooMany) checks.notBefore = System.currentTimeMillis() + e.seconds.coerceIn(60, 86_400) * 1000
        if (result != "refused") result = "unable"
        retry = true
      }
    }
    checks.looked(result)
    if (retry) again() else Result.success()
  }
  /** Growing pauses, five tries, and then the next turn. */
  private fun again(): Result = if (runAttemptCount < 5) Result.retry() else Result.success()

  companion object {
    private val LOCK = Any()
    /** Set while the app is running, so that it takes in what came without waiting for the next start. */
    @Volatile var arrived: (() -> Unit)? = null
  }
}
