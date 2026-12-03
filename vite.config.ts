import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';

// `vite build --mode gh-pages` builds assets for the project GitHub Pages URL.
export default defineConfig(({ mode }) => ({
  base: mode === 'gh-pages' ? '/utsavmehta/' : '/',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, 'src') },
  },
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('/node_modules/three/')) return 'vendor-three';
          if (
            id.includes('/node_modules/@react-three/') ||
            id.includes('/node_modules/postprocessing/')
          )
            return 'vendor-r3f';
          if (id.includes('/node_modules/gsap/') || id.includes('/node_modules/lenis/'))
            return 'vendor-motion';
          return undefined;
        },
      },
    },
  },
}));
