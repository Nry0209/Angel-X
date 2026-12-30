import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'
import path from 'path'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  if (mode === 'production') {
    for (const key of ['VITE_API_BASE_URL', 'VITE_SERVER_BASE_URL']) {
      if (!env[key]) throw new Error(`${key} must be configured for production builds`)
      if (!env[key].startsWith('https://')) throw new Error(`${key} must use HTTPS in production`)
      try {
        new URL(env[key])
      } catch {
        throw new Error(`${key} must be a valid HTTPS URL`)
      }
    }
  }

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return undefined
            if (id.includes('recharts')) return 'charts-vendor'
            if (id.includes('lucide-react')) return 'icons-vendor'
            if (id.includes('react-router-dom') || /[\\/]react(-dom)?[\\/]/.test(id)) return 'react-vendor'
            return undefined
          },
        },
      },
    },
    server: {
      port: 5173,
    },
  }
})
