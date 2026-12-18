import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // La ruta relativa hace que los recursos funcionen en GitHub Pages y Firebase Hosting.
  base: './',
  plugins: [vue(), tailwindcss()],
})
