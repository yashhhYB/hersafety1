package expo.modules.sosgesture

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class BootReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    if (Prefs.isEnabled(context)) {
      try { SosGestureService.start(context) } catch (_: Exception) {}
    }
  }
}
