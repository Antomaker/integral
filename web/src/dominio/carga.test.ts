import { expect, it } from 'vitest';

// Stryker no cuenta como fallo un archivo de pruebas que no llega a cargar; importarlo dentro de una prueba sí se ve.
it('los esquemas del contenido se pueden construir', async () => {
  const { montarContenido } = await import('./contenido');
  expect(() => montarContenido({})).toThrow(/mapa\.json/);
});
