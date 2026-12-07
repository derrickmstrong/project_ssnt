import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, './src') } },
  // The site is served from the domain root (see "homepage" in package.json),
  // so this is the empty string CRA used to give us.
  define: { 'process.env.PUBLIC_URL': JSON.stringify('') },
  // Keep the output folder the deploy script already publishes.
  // (Bundles go in /static so they don't mix with the photos in /assets.)
  build: { outDir: 'build', assetsDir: 'static' },
  // Sanity's CORS allow-list has localhost:3000 (CRA's old port), so keep it.
  server: { port: 3000, strictPort: true },
  preview: { port: 3000, strictPort: true },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.js',
  },
});
