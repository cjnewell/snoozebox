import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Vite allows one dev server for each cache. The tests have their own, so that
  // they can run while the app is running.
  cacheDir: process.env.VITE_CACHE_DIR,
  // The browser's database loads parts of itself by address, which Vite's
  // bundling of packages would break.
  optimizeDeps: { exclude: ['jeep-sqlite'] },
})
