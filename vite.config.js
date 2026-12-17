import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/apex-logistics-demo/',
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
