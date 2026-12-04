import { defineConfig } from 'vite';

export default defineConfig({
  base: '/joining-pipes/',
  // D-028: build id shown on every sheet.
  define: { __BUILD_ID__: JSON.stringify((process.env.GITHUB_SHA || 'local').slice(0, 7)) },
  build: { outDir: 'dist', emptyOutDir: true },
});
