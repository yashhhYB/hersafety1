// Expo config plugin: lets MainActivity appear over the lock screen and wake the display when the
// power-button SOS fires (full-screen intent from modules/sos-gesture). Nothing else is changed.
const { withAndroidManifest } = require('expo/config-plugins')

module.exports = function withSosGesture(config) {
  return withAndroidManifest(config, (c) => {
    const app = c.modResults.manifest.application?.[0]
    const main = app?.activity?.find((a) => a.$['android:name'] === '.MainActivity')
    if (main) {
      main.$['android:showWhenLocked'] = 'true'
      main.$['android:turnScreenOn'] = 'true'
    }
    return c
  })
}
