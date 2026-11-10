import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const apiProxy = {
  '/api': {
    target: 'http://127.0.0.1:5195',
    changeOrigin: true,
  },
}

export default defineConfig({
  plugins: [react()],
  server: { port: 5194, host: '::', strictPort: true, proxy: apiProxy },
  preview: { port: 5194, host: '::', strictPort: true, proxy: apiProxy },
})
