import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

import { cloudflare } from "@cloudflare/vite-plugin";

export default defineConfig({
  plugins: [react(), cloudflare()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom') || id.includes('node_modules/react-router-dom')) {
            return 'vendor'
          }
          if (id.includes('node_modules/framer-motion')) return 'animations'
          if (id.includes('node_modules/konva') || id.includes('node_modules/react-konva')) return 'canvas'
          if (id.includes('node_modules/zustand')) return 'state'
        },
      },
    },
  },
  server: {
    port: 5173,
    host: true,
  },
})