import { App } from '@capacitor/app'

// The welcome screen, and a household's home screen.
const FIRST_SCREENS = /^\/(households\/[^/]+)?$/

/**
 * Android's back gesture: close what is open, or else go back a screen. On a
 * first screen, leave the app. iPhones never send this.
 */
function goBack() {
  const open = [...document.querySelectorAll('.MuiModal-root')].at(-1)
  if (open) {
    // Dialogs and menus already know what to do with Escape.
    const inside = open.contains(document.activeElement)
    const target = inside ? document.activeElement! : open
    target.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    )
  } else if (FIRST_SCREENS.test(window.location.pathname)) {
    void App.minimizeApp()
  } else {
    window.history.back()
  }
}

/** Call this once, when the app starts. */
export function listenForBackGesture() {
  void App.addListener('backButton', goBack)
}
