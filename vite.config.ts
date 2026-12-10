import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  server: {
    port: 5175,
    host: true
  },
  build: {
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/framer-motion')) {
            return 'vendor-motion';
          }
          if (id.includes('src/data/officialRecipes')) {
            return 'data-recipes';
          }
          if (id.includes('src/data/challenges') || id.includes('src/data/lifeChallenges')) {
            return 'data-challenges';
          }
          if (id.includes('src/i18n/jaAutoTranslate') || id.includes('src/i18n/calculatorsJa')) {
            return 'i18n-ja';
          }
          if (id.includes('src/i18n/enAutoTranslate')) {
            return 'i18n-en';
          }
        }
      }
    }
  }
});
