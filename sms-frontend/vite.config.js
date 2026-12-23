import http from 'node:http'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const noKeepAliveAgent = new http.Agent({ keepAlive: false })

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  build: {
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'icons': ['lucide-react'],
          'charts': ['recharts'],
          'excel': ['exceljs', 'xlsx'],
          'pdf': ['jspdf', 'jspdf-autotable', 'html2canvas'],
          'maps': ['leaflet', 'react-leaflet'],
          'ocr': ['tesseract.js']
        }
      }
    }
  },
  server: {
    allowedHosts: [
      '.ngrok-free.dev' // Ligtas pa rin ang ngrok tunnel mo
    ],
    proxy: {
      '/api': {
        // 🚀 DYNAMIC PORT ALIGNMENT: Direkta nang nakaturo sa Node.js Engine mo!
        target: 'http://127.0.0.1:5000',
        changeOrigin: true,
        agent: noKeepAliveAgent,
        timeout: 60000,
        proxyTimeout: 60000,
        rewrite: (path) => path
      }
    }
  }
})