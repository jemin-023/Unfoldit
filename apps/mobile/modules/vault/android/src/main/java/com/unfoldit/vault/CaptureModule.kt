package com.unfoldit.vault

import android.content.Context
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlinx.coroutines.CancellationException
import org.json.JSONObject

/**
 * Bringing pages in: camera, reader process. For now only the Task 1 trial, which runs in the self-test app and answers with JSON text.
 * The real functions (take a picture, open a file, read a page) are added here by the later tasks.
 */
class CaptureModule : Module() {
  private val context: Context get() = appContext.reactContext?.applicationContext ?: throw Exceptions.ReactContextLost()
  private val trial by lazy { Trial(context) { appContext.currentActivity } }

  override fun definition() = ModuleDefinition {
    Name("Capture")
    /** Self-test app only. The exception, if there is one, goes back as data so that it can be written down exactly. */
    AsyncFunction("trial") Coroutine { op: String, arg: String ->
      check(context.packageName.endsWith(".selftest")) { "self-test app only" }
      try { trial.run(op, arg) } catch (e: CancellationException) { throw e } catch (e: Throwable) {
        JSONObject().put("exception", e.javaClass.name).put("message", e.message?.take(300)).put("cause", e.cause?.let { "${it.javaClass.name}: ${it.message?.take(300)}" }).toString()
      }
    }
  }
}
