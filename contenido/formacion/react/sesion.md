La API da un token al entrar, y hay que mandarlo en cada petición. Se hace en un solo sitio:

```ts
let pase: string | undefined;

export class SesionCaducada extends Error {}

export async function pedir(ruta: string, opciones: RequestInit = {}): Promise<Response> {
  const cabeceras = new Headers(opciones.headers);
  if (pase) cabeceras.set('Authorization', `Bearer ${pase}`);
  const respuesta = await fetch(ruta, { ...opciones, headers: cabeceras });
  if (respuesta.status === 401) {
    pase = undefined;
    throw new SesionCaducada('Vuelve a entrar');
  }
  return respuesta;
}
```

Y al entrar:

```ts
export async function entrar(usuario: string, clave: string): Promise<boolean> {
  const respuesta = await fetch('/api/sesion', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ usuario, clave }),
  });
  if (!respuesta.ok) return false;
  pase = (await respuesta.json()).token;
  return true;
}
```

Todo lo demás llama a `pedir`. Nadie más escribe `Authorization`.

## Dónde guardar el token

| Sitio | Al recargar | Si se cuela código ajeno en la página (XSS) |
|---|---|---|
| Una variable, como aquí | Se pierde | Es más difícil de encontrar |
| `localStorage` | Sigue | Lo lee con una línea |
| Cookie `HttpOnly` | Sigue | JavaScript no puede leerla |

La cookie la pone el servidor y viaja sola. Por eso mismo hay que protegerse de **CSRF**, que otra web provoque peticiones en tu nombre: `SameSite` y el token CSRF de Spring Security. Ninguna opción es gratis.

## 401 no es 403

- **401**: no sé quién eres. Lleva a la pantalla de entrada.
- **403**: sé quién eres y no puedes. Entrar otra vez no ayuda; dilo.

## Ocultar no es proteger

Quitar el botón «Borrar» a quien no es administrador es comodidad. Todo el código de React está en el navegador de cualquiera, así que **el permiso lo comprueba Spring** en cada petición.

**Qué cedes:** con la variable, recargar obliga a entrar de nuevo. Es lo más simple para aprender; en una aplicación real suele ganar la cookie `HttpOnly`.

**En la entrevista:** «¿Dónde guardas un JWT?» No hay una respuesta única: di qué riesgo tiene cada sitio y cuál aceptas.
