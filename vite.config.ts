import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative base works for any GitHub Pages repository name (and a user site).
// Set BASE_PATH (e.g. "/bhavya-portfolio/") to pin an absolute base instead.
export default defineConfig({
  base: process.env.BASE_PATH ?? './',
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  build: { outDir: 'dist', chunkSizeWarningLimit: 700 },
})
