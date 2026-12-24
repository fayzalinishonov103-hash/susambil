import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  base: process.env.SITE_BASE || '/',
  plugins: [react(), tailwindcss()],
  build: {
    assetsInlineLimit: 0,
    // The trial copy is one file, so nothing may be split off from it.
    ...(process.env.VITE_ROUTER === 'hash' && { rolldownOptions: { output: { codeSplitting: false } } }),
  },
});
