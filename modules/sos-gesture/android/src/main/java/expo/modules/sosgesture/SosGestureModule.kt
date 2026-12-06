package expo.modules.sosgesture

import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.Build
import androidx.core.content.ContextCompat
import android.content.BroadcastReceiver
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/**
 * JS API:
 *   start()        – starts the foreground watcher (shows a small persistent notification)
 *   stop()         – stops it
 *   isRunning()    – Boolean
 *   setSilent(b)   – Silent SOS: the power-button trigger neither vibrates nor makes a sound
 *   event "onSosTrigger" { source: "power", at: Long } – fired when the app is alive and the gesture happened
 */
class SosGestureModule : Module() {
  private var receiver: BroadcastReceiver? = null

  override fun definition() = ModuleDefinition {
    Name("SosGesture")
    Events("onSosTrigger")

    Function("start") {
      val ctx = appContext.reactContext ?: return@Function false
      Prefs.setEnabled(ctx, true)
      SosGestureService.start(ctx)
      true
    }

    Function("stop") {
      val ctx = appContext.reactContext ?: return@Function false
      Prefs.setEnabled(ctx, false)
      SosGestureService.stop(ctx)
      true
    }

    Function("isRunning") {
      val ctx = appContext.reactContext ?: return@Function false
      SosGestureService.running
    }

    Function("isEnabled") {
      val ctx = appContext.reactContext ?: return@Function false
      Prefs.isEnabled(ctx)
    }

    Function("setSilent") { silent: Boolean ->
      val ctx = appContext.reactContext ?: return@Function false
      Prefs.setSilent(ctx, silent)
      true
    }

    // Android 14+: full-screen notifications need a one-time user grant for non-call apps.
    Function("canUseFullScreenIntent") {
      val ctx = appContext.reactContext ?: return@Function true
      if (Build.VERSION.SDK_INT >= 34) {
        val nm = ctx.getSystemService(Context.NOTIFICATION_SERVICE) as android.app.NotificationManager
        nm.canUseFullScreenIntent()
      } else true
    }

    Function("openFullScreenIntentSettings") {
      val ctx = appContext.reactContext ?: return@Function false
      if (Build.VERSION.SDK_INT >= 34) {
        val i = Intent(android.provider.Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT, android.net.Uri.parse("package:" + ctx.packageName))
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        try { ctx.startActivity(i); true } catch (_: Exception) { false }
      } else false
    }

    Function("openBatterySettings") {
      val ctx = appContext.reactContext ?: return@Function false
      val i = Intent(android.provider.Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)
      i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      try { ctx.startActivity(i); true } catch (_: Exception) { false }
    }

    Function("openEmergencySosSettings") {
      val ctx = appContext.reactContext ?: return@Function false
      // Pixel/stock: "Safety & emergency". OEMs differ, so fall back to the main Settings screen.
      val tries = listOf("android.settings.SAFETY_CENTER", "android.settings.EMERGENCY_SETTINGS", android.provider.Settings.ACTION_SETTINGS)
      for (a in tries) {
        try {
          val i = Intent(a).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
          if (i.resolveActivity(ctx.packageManager) != null) { ctx.startActivity(i); return@Function true }
        } catch (_: Exception) {}
      }
      false
    }

    OnStartObserving {
      val ctx = appContext.reactContext ?: return@OnStartObserving
      val r = object : BroadcastReceiver() {
        override fun onReceive(c: Context?, intent: Intent?) {
          sendEvent("onSosTrigger", mapOf("source" to "power", "at" to System.currentTimeMillis()))
        }
      }
      receiver = r
      ContextCompat.registerReceiver(ctx, r, IntentFilter(SosGestureService.ACTION_TRIGGERED), ContextCompat.RECEIVER_NOT_EXPORTED)
    }

    OnStopObserving {
      val ctx = appContext.reactContext
      receiver?.let { r -> try { ctx?.unregisterReceiver(r) } catch (_: Exception) {} }
      receiver = null
    }
  }
}

object Prefs {
  private const val FILE = "sos_gesture"
  private const val KEY = "enabled"
  fun isEnabled(ctx: Context) = ctx.getSharedPreferences(FILE, Context.MODE_PRIVATE).getBoolean(KEY, false)
  fun setEnabled(ctx: Context, v: Boolean) { ctx.getSharedPreferences(FILE, Context.MODE_PRIVATE).edit().putBoolean(KEY, v).apply() }
  private const val KEY_SILENT = "silent"
  fun isSilent(ctx: Context) = ctx.getSharedPreferences(FILE, Context.MODE_PRIVATE).getBoolean(KEY_SILENT, false)
  fun setSilent(ctx: Context, v: Boolean) { ctx.getSharedPreferences(FILE, Context.MODE_PRIVATE).edit().putBoolean(KEY_SILENT, v).apply() }
}
