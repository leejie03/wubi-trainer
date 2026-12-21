import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

// BASE_PATH=/wubi-trainer/ for GitHub Pages project sites
export default defineConfig({
  plugins: [react()],
  base: process.env.BASE_PATH || "/",
})
