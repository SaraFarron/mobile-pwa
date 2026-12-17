import preact from '@preact/preset-vite'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

export default defineConfig(({ mode }) => ({
  plugins: [
    preact(),
    // The Capacitor build (`vite build --mode capacitor`) runs inside the APK WebView,
    // so the service worker and manifest are left out of it.
    mode !== 'capacitor' &&
      VitePWA({
        registerType: 'autoUpdate',
        manifest: {
          name: 'Hello PWA',
          short_name: 'Hello PWA',
          description: 'Minimal Preact application.',
          theme_color: '#673ab8',
          background_color: '#ffffff',
          display: 'standalone',
          start_url: '/',
          scope: '/',
          icons: [
            { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
            { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
            { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,png,webmanifest}'],
        },
      }),
  ],
  server: {
    host: '0.0.0.0',
  },
  preview: {
    host: '0.0.0.0',
  },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.tsx'],
  },
}))
