import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import fs from 'fs'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'serve-qrcode',
      configureServer(server) {
        server.middlewares.use('/QRcode.html', (_req, res) => {
          const filePath = path.resolve(__dirname, '..', 'QRcode.html')
          const content = fs.readFileSync(filePath, 'utf-8')
          res.setHeader('Content-Type', 'text/html')
          res.end(content)
        })
      },
      closeBundle() {
        const src = path.resolve(__dirname, '..', 'QRcode.html')
        const dest = path.resolve(__dirname, 'dist', 'QRcode.html')
        if (fs.existsSync(src)) {
          fs.copyFileSync(src, dest)
        }
      },
    },
  ],
})
