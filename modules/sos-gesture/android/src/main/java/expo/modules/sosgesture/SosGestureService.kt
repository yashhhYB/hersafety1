package expo.modules.sosgesture

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.ServiceInfo
import android.net.Uri
import android.os.Build
import android.os.IBinder
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat

/**
 * Foreground service that turns a fast double press of the power button into an SOS.
 *
 * Android never tells apps about power-button presses while the phone is locked. What it does
 * broadcast is the screen going OFF and ON. A double press = off → on → off → on. We count those
 * transitions with the same rules as src/lib/powerTrigger.ts (window 1.6 s, bounce filter 120 ms,
 * cool-down 15 s). When it fires we post a full-screen, high-priority notification that opens the
 * app's SOS countdown (hersafety://sos?auto=1&src=power) and also broadcast to JS if the app is alive.
 *
 * The always-on notification carries an "SOS" action (hersafety://sos?auto=1&src=notification).
 * Silent SOS (Prefs.isSilent): no vibration, and the alert goes out on a channel without sound.
 */
class SosGestureService : Service() {

  companion object {
    const val ACTION_TRIGGERED = "app.hersafety.SOS_TRIGGERED"
    private const val CH_WATCH = "sos_watch"
    private const val CH_ALERT = "sos_alert"
    private const val CH_ALERT_SILENT = "sos_alert_silent"
    private const val ID_WATCH = 4101
    private const val ID_ALERT = 4102
    private const val WINDOW_MS = 1600L
    private const val MIN_GAP_MS = 120L
    private const val COOLDOWN_MS = 15_000L
    private const val TRANSITIONS = 4

    @Volatile var running = false
      private set

    fun start(ctx: Context) {
      val i = Intent(ctx, SosGestureService::class.java)
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) ctx.startForegroundService(i) else ctx.startService(i)
    }
    fun stop(ctx: Context) { ctx.stopService(Intent(ctx, SosGestureService::class.java)) }
  }

  private val stamps = ArrayDeque<Long>()
  private var lastTrigger = 0L

  private val screenReceiver = object : BroadcastReceiver() {
    override fun onReceive(c: Context, intent: Intent) {
      when (intent.action) {
        Intent.ACTION_SCREEN_OFF, Intent.ACTION_SCREEN_ON -> feed(System.currentTimeMillis())
      }
    }
  }

  override fun onCreate() {
    super.onCreate()
    createChannels()
    val f = IntentFilter().apply { addAction(Intent.ACTION_SCREEN_OFF); addAction(Intent.ACTION_SCREEN_ON) }
    // Screen events are protected system broadcasts: they must be registered at runtime.
    ContextCompat.registerReceiver(this, screenReceiver, f, ContextCompat.RECEIVER_NOT_EXPORTED)
  }

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    val n = watchNotification()
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
      startForeground(ID_WATCH, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE)
    } else {
      startForeground(ID_WATCH, n)
    }
    running = true
    return START_STICKY
  }

  override fun onDestroy() {
    running = false
    try { unregisterReceiver(screenReceiver) } catch (_: Exception) {}
    super.onDestroy()
  }

  override fun onBind(intent: Intent?): IBinder? = null

  /** Same algorithm as powerTrigger.ts `feed`. */
  @Synchronized
  private fun feed(now: Long) {
    if (lastTrigger != 0L && now - lastTrigger < COOLDOWN_MS) return
    val last = stamps.lastOrNull()
    if (last != null && now - last < MIN_GAP_MS) return
    stamps.addLast(now)
    while (stamps.isNotEmpty() && now - stamps.first() > WINDOW_MS) stamps.removeFirst()
    while (stamps.size > TRANSITIONS) stamps.removeFirst()
    if (stamps.size >= TRANSITIONS) {
      stamps.clear()
      lastTrigger = now
      trigger()
    }
  }

  private fun trigger() {
    val silent = Prefs.isSilent(this)
    if (!silent) vibrate()
    // 1) Tell the app if it is alive (JS listener in src/lib/useSosTriggers.ts).
    sendBroadcast(Intent(ACTION_TRIGGERED).setPackage(packageName))
    // 2) Open the SOS countdown screen. A full-screen intent is the only route Android allows
    //    from the background; it also works on the lock screen when the activity allows it.
    val open = Intent(Intent.ACTION_VIEW, Uri.parse("hersafety://sos?auto=1&src=power")).apply {
      setPackage(packageName)
      addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
    }
    val flags = PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
    val pi = PendingIntent.getActivity(this, 1, open, flags)
    val n = NotificationCompat.Builder(this, if (silent) CH_ALERT_SILENT else CH_ALERT)
      .setSmallIcon(android.R.drawable.ic_dialog_alert)
      .setContentTitle("SOS starting")
      .setContentText("Tap to open. You have 3 seconds to cancel.")
      .setPriority(NotificationCompat.PRIORITY_MAX)
      .setCategory(NotificationCompat.CATEGORY_CALL)
      .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
      .setAutoCancel(true)
      .setOngoing(false)
      .setContentIntent(pi)
      .setFullScreenIntent(pi, true)
      .build()
    val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
    nm.notify(ID_ALERT, n)
    // 3) Best effort direct launch (allowed when the app was recently in the foreground).
    try { startActivity(open) } catch (_: Exception) {}
  }

  private fun vibrate() {
    try {
      val v: Vibrator = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        (getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as VibratorManager).defaultVibrator
      } else {
        @Suppress("DEPRECATION") getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
      }
      v.vibrate(VibrationEffect.createWaveform(longArrayOf(0, 80, 60, 80, 60, 200), -1))
    } catch (_: Exception) {}
  }

  private fun watchNotification(): Notification {
    val open = Intent(Intent.ACTION_VIEW, Uri.parse("hersafety://sos-triggers")).apply { setPackage(packageName); addFlags(Intent.FLAG_ACTIVITY_NEW_TASK) }
    val pi = PendingIntent.getActivity(this, 2, open, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
    // "SOS" action button: starts the same countdown as the power button, tagged src=notification.
    val sos = Intent(Intent.ACTION_VIEW, Uri.parse("hersafety://sos?auto=1&src=notification")).apply {
      setPackage(packageName)
      addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
    }
    val sosPi = PendingIntent.getActivity(this, 3, sos, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
    return NotificationCompat.Builder(this, CH_WATCH)
      .setSmallIcon(android.R.drawable.ic_lock_idle_lock)
      .setContentTitle("HerSafety is ready")
      .setContentText("Press the power button twice, fast, to start SOS.")
      .setPriority(NotificationCompat.PRIORITY_MIN)
      .setOngoing(true)
      .setSilent(true)
      .setContentIntent(pi)
      .addAction(android.R.drawable.ic_dialog_alert, "SOS", sosPi)
      .setForegroundServiceBehavior(NotificationCompat.FOREGROUND_SERVICE_IMMEDIATE)
      .build()
  }

  private fun createChannels() {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
    val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
    nm.createNotificationChannel(NotificationChannel(CH_WATCH, "Power-button SOS (always on)", NotificationManager.IMPORTANCE_MIN).apply {
      description = "Quiet notification that shows the power-button trigger is active."
      setShowBadge(false)
    })
    nm.createNotificationChannel(NotificationChannel(CH_ALERT, "SOS starting", NotificationManager.IMPORTANCE_HIGH).apply {
      description = "Shown when SOS is triggered from the power button."
      lockscreenVisibility = Notification.VISIBILITY_PUBLIC
      enableVibration(true)
    })
    // Same importance (needed for the full-screen intent) but no sound and no vibration.
    nm.createNotificationChannel(NotificationChannel(CH_ALERT_SILENT, "SOS starting (silent)", NotificationManager.IMPORTANCE_HIGH).apply {
      description = "Shown when SOS is triggered while Silent SOS is on. No sound, no vibration."
      lockscreenVisibility = Notification.VISIBILITY_PUBLIC
      setSound(null, null)
      enableVibration(false)
    })
  }
}
