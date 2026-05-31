import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react()],
    server: {
      port: 3000,
      strictPort: false,
    },
    define: {
      // Explicitly define so Vercel bakes it in during build
      // Falls back to production URL if VITE_API_URL is not set
      'import.meta.env.VITE_API_URL': JSON.stringify(
        env.VITE_API_URL || 'https://real-time-crowd-management-system-m.vercel.app/api'
      ),
    },
  }
})
