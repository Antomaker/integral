import { defineConfig } from 'vitest/config';

// Para la mutación: solo las reglas puras, sin navegador simulado.
export default defineConfig({ test: { environment: 'node', include: ['src/dominio/*.test.ts'] } });
