La API de Spring Boot ofrece `GET /api/productos?texto=`. Pedirla es una función normal, fuera de cualquier componente:

```ts
export async function pedirProductos(texto: string, signal: AbortSignal): Promise<Producto[]> {
  const respuesta = await fetch(`/api/productos?texto=${encodeURIComponent(texto)}`, { signal });
  if (!respuesta.ok) throw new Error(`La API respondió ${respuesta.status}`);
  return respuesta.json();
}
```

- `fetch` **no falla** con un 404 o un 500: por eso se mira `ok`.
- `encodeURIComponent` protege la dirección: sin él, un `&` en la búsqueda la corta.

## Cuándo se llama

Pintar no debe tener efectos. Lo que toca algo de fuera, como la red, va en un `useEffect`:

```tsx
useEffect(() => {
  const control = new AbortController();
  pedirProductos(texto, control.signal)
    .then(setProductos)
    .catch((error) => { if (!control.signal.aborted) setError(error.message); });
  return () => control.abort();
}, [texto]);
```

- `[texto]` son las **dependencias**: se repite cuando `texto` cambia.
- `[]` lo ejecuta al aparecer el componente. **Sin lista, se ejecuta en cada pintada**: si además guarda estado, no para de pedir.
- La función que devuelve es la **limpieza**: se ejecuta antes de repetir y al desaparecer.

## Por qué cancelar

Escribes «te» y luego «tec». Salen dos peticiones y nada garantiza el orden. Si la de «te» llega la última, la pantalla enseña los resultados de «te» con «tec» escrito. Lo reprodujimos: sin cancelar, gana la última en llegar.

## Dos peticiones al arrancar

En desarrollo, `StrictMode` monta el componente, lo limpia y lo vuelve a montar: el efecto entra, limpia y entra. Es a propósito, para descubrir limpiezas olvidadas. En producción ocurre una vez.

**Qué cedes:** con `useEffect` escribes tú la cancelación, la repetición y la caché. Bibliotecas como TanStack Query lo traen hecho, y son una dependencia más que aprender.

**En la entrevista:** «¿Qué es una condición de carrera en una búsqueda?» «Dos respuestas que llegan en otro orden. Se cancela la anterior en la limpieza del efecto».
