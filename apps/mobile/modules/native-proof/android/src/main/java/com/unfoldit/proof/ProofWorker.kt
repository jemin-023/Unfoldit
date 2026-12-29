package com.unfoldit.proof

import android.content.Context
import androidx.work.Worker
import androidx.work.WorkerParameters
import java.io.File

/** Hashes a bundled public notice and saves the result. Needs no network and no open screen. */
class ProofWorker(context: Context, params: WorkerParameters) : Worker(context, params) {
  override fun doWork(): Result {
    val c = applicationContext
    val workId = inputData.getString("workId") ?: return Result.failure()
    TrialStore.markWork(c, workId) { if (!it.has("started")) it.put("started", moment(c)).put("workerProcess", processId) }
    return try {
      val hash = c.assets.open(NOTICE).use { sha256(it) }
      val saved = File(c.filesDir, "phase0-job-result.txt")
      saved.writeText("$workId $hash")
      check(saved.readText() == "$workId $hash")
      TrialStore.markWork(c, workId) { if (!it.has("finished")) it.put("finished", moment(c)) }
      Result.success()
    } catch (e: Exception) {
      TrialStore.markWork(c, workId) { it.put("error", "worker-failed") }
      Result.failure()
    }
  }
}
