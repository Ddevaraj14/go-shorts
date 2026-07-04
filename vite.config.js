import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/go-shorts/',
  server: {
    port: parseInt(process.env.PORT || '5173'),
  },
})
