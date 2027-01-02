import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core'
import { useColorScheme } from '@mui/material/styles'
import { useEffect } from 'react'

/**
 * Keeps the phone's clock and battery readable when the theme chosen in the app
 * differs from the phone's own.
 */
function SystemBarsColor() {
  const { colorScheme } = useColorScheme()

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return
    void SystemBars.setStyle({
      style: colorScheme === 'dark' ? SystemBarsStyle.Dark : SystemBarsStyle.Light,
    })
  }, [colorScheme])

  return null
}

export default SystemBarsColor
