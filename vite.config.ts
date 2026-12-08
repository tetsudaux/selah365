import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Relative base path ('./') guarantees clean asset resolution on GitHub Pages subpaths
// (https://<user>.github.io/<repo>/) as well as root domains and local dev.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
});
