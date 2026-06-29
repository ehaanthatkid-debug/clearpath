import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
// Relative base for the production build so assets resolve under a project
// subpath (e.g. GitHub Pages /clearpath/). Dev server stays at root.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? './' : '/',
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
  },
}))
