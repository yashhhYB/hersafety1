package expo.modules.sosgesture

import android.app.PendingIntent
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.service.quicksettings.Tile
import android.service.quicksettings.TileService

/**
 * Quick Settings tile "HerSafety SOS": one tap from the pull-down panel opens the SOS countdown
 * (hersafety://sos?auto=1&src=tile) — the same 3-second cancel window as every other trigger.
 *
 * The tile works on its own: it does not need the power-button watcher service to be running.
 * Label and icon come from the manifest entry; nothing is read or stored here.
 */
class SosTileService : TileService() {

  override fun onStartListening() {
    super.onStartListening()
    // A plain action tile: never shown as "on".
    val tile = qsTile ?: return
    tile.state = Tile.STATE_INACTIVE
    tile.updateTile()
  }

  override fun onClick() {
    super.onClick()
    val open = Intent(Intent.ACTION_VIEW, Uri.parse("hersafety://sos?auto=1&src=tile")).apply {
      setPackage(packageName)
      addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
    }
    try {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
        // Android 14+: tiles must hand over a PendingIntent (the Intent overload throws).
        val pi = PendingIntent.getActivity(this, 4, open, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        startActivityAndCollapse(pi)
      } else {
        @Suppress("DEPRECATION")
        startActivityAndCollapse(open)
      }
    } catch (_: Exception) {
      // Last resort — never let a tap on the SOS tile do nothing.
      try { startActivity(open) } catch (_: Exception) {}
    }
  }
}
