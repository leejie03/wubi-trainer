import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import { VitePWA } from "vite-plugin-pwa"

// BASE_PATH=/wubi-trainer/ for GitHub Pages project sites
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.ico", "apple-touch-icon-180x180.png"],
      manifest: {
        name: "五笔 86 练习",
        short_name: "五笔练习",
        description: "五笔 86 字根、单字、词组练习",
        lang: "zh-CN",
        theme_color: "#2563eb",
        background_color: "#fafafa",
        display: "standalone",
        icons: [
          { src: "pwa-64x64.png", sizes: "64x64", type: "image/png" },
          { src: "pwa-192x192.png", sizes: "192x192", type: "image/png" },
          { src: "pwa-512x512.png", sizes: "512x512", type: "image/png" },
          {
            src: "maskable-icon-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        // precache the stroke files too (~4.7 MB), so every drill works offline
        globPatterns: ["**/*.{js,css,html,ico,png,svg,ttf,json}"],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
      },
    }),
  ],
  base: process.env.BASE_PATH || "/",
})
