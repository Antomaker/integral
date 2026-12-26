import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { atlas } from './atlas.plugin.ts';

const proxy = { '/taller': { target: 'http://127.0.0.1:8090', rewrite: (ruta: string) => ruta.replace('/taller', '/api') } };

export default defineConfig({
  base: './', // rutas relativas: la misma compilación vale en la raíz y en /integral/ de GitHub Pages
  plugins: [react(), atlas()],
  server: { port: 5173, strictPort: true, proxy, fs: { allow: ['..'] }, watch: { ignored: ['**/.stryker-tmp/**', '**/coverage/**'] } },
  preview: { port: 4173, strictPort: true, proxy },
  build: { chunkSizeWarningLimit: 1200 },
  test: {
    environment: 'jsdom',
    // Una mutación interrumpida deja una copia de la web en .stryker-tmp: sus pruebas no son las nuestras.
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: { provider: 'v8', include: ['src/**'], exclude: ['src/**/*.test.*', 'src/main.tsx'], reporter: ['text-summary', 'json'] },
  },
});
