import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],

  server: {
    port: 5173,           // React dev server runs on this port
    proxy: {
      // Any request starting with /api gets forwarded to the backend
      // e.g., fetch("/api/submit") → http://localhost:8000/submit
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '') // strip the /api prefix
      }
    }
  }
})