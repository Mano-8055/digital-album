import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Prevent Vite from scanning public/landing-pages HTML as an entry point
    watch: {
      ignored: ['**/public/landing-pages/**'],
    },
  },
  optimizeDeps: {
    // Exclude the landing page HTML from dependency scanning
    exclude: ['/public/landing-pages/meng-to-sketchbook.html'],
  },
})