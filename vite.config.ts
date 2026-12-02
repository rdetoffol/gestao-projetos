import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
const base = '/gestao-projetos/'
export default defineConfig({
  base,
  plugins: [react(), VitePWA({
    registerType: 'autoUpdate', includeAssets: ['icon.svg', 'pwa-192.png', 'pwa-512.png'],
    manifest: { name: 'CronoAgile', short_name: 'CronoAgile', description: 'Portfólio, WBS, Sprints e Gantt offline', display: 'standalone', id: base, start_url: base, scope: base, theme_color: '#004ac6', background_color: '#f8f9ff',
      icons: [{ src: 'pwa-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' }, { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }, { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] },
    workbox: { globPatterns: ['**/*.{js,css,html,svg,woff2}'], navigateFallback: base + 'index.html',
      runtimeCaching: [{ urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/, handler: 'CacheFirst', options: { cacheName: 'fonts', expiration: { maxEntries: 20 } } }] }
  })]
})
