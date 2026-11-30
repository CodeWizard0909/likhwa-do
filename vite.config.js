import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // In dev, `npm start` runs the API on 3000 and Vite proxies to it.
  server: { proxy: { '/api': 'http://localhost:3000' } },
})
