import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base is the GitHub Pages sub-path; override with BASE=/ for other hosts.
export default defineConfig({
  base: process.env.BASE ?? '/wanda-x-builder/',
  plugins: [react()],
});
