Una prueba de pantalla hace lo que haría una persona: mira, escribe y vuelve a mirar. Con **Vitest** y **Testing Library**:

```tsx
// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { Lista } from './Lista';

it('enseña lo que responde la API y busca lo que escribes', async () => {
  const api = vi.fn((url: string) => Promise.resolve(Response.json(
    url.includes('zzz') ? [] : [{ id: 1, nombre: 'Teclado', precio: 49.9 }],
  )));
  vi.stubGlobal('fetch', api);

  render(<Lista />);
  expect(await screen.findByText('Teclado: 49.9 €')).toBeTruthy();

  await userEvent.type(screen.getByLabelText('Buscar'), 'zzz');
  expect(await screen.findByText('No hay productos con ese nombre.')).toBeTruthy();
});
```

La API es de mentira: la prueba es rápida y no depende de que Spring esté encendido.

## Buscar como busca una persona

| Función | Si no está |
|---|---|
| `getBy…` | Falla en el momento |
| `findBy…` | **Espera** un rato a que aparezca, y luego falla |
| `queryBy…` | Devuelve `null`: para comprobar que algo **no** está |

Tras una petición se usa `findBy`, con `await`. Con `getBy` la prueba fallaría, porque la respuesta aún no ha llegado.

Busca por texto, por etiqueta o por función (`getByRole('button', { name: 'Guardar' })`). Si no encuentras un campo por su etiqueta, tampoco lo encuentra un lector de pantalla.

## Prueba también el fallo

```tsx
vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response('', { status: 500 }))));
render(<Lista />);
expect((await screen.findByRole('alert')).textContent).toBe('La API respondió 500');
```

## Lo que no demuestra

Que tu API de mentira se parezca a la de verdad. Si Spring cambia `nombre` por `titulo`, esta prueba sigue en verde. Hace falta al menos una prueba con las dos partes en marcha.

**Qué cedes:** es rápida porque simula el navegador y la red. Lo que ocurre entre las piezas reales queda fuera.

**En la entrevista:** «¿Qué pruebas en un componente?» «Lo que ve quien lo usa. No el estado interno: si cambio la implementación, la prueba debe seguir valiendo».
