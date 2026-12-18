import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Inside Docker (docker compose up dev) file events don't always reach the container, so poll.
    watch: process.env.VITE_POLLING === 'true' ? { usePolling: true, interval: 200 } : undefined,
  },
})
