import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Production build is served from GitHub Pages at /Focus_carryl/.
// Dev server stays at / so `npm run dev` works normally.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/Focus_carryl/' : '/',
  plugins: [vue()],
}))
