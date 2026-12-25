Crear un producto es un `POST` con JSON. En Spring lo recibe `@RequestBody`:

```ts
const respuesta = await fetch('/api/productos', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(nuevo),
});
```

Las tres líneas hacen falta. Sin `Content-Type`, `fetch` manda el texto como `text/plain` y Spring contesta **415**: «Content-Type 'text/plain;charset=UTF-8' is not supported».

Los nombres del objeto tienen que ser los del `record`: `nombre` y `precio`.

## Que no se envíe dos veces

```tsx
const [enviando, setEnviando] = useState(false);

async function enviar(evento: FormEvent) {
  evento.preventDefault();
  setEnviando(true);
  try {
    await crearProducto({ nombre, precio: Number(precio) });
    alCrear();
  } finally {
    setEnviando(false);
  }
}

<button disabled={enviando}>{enviando ? 'Guardando…' : 'Guardar'}</button>
```

`finally` se ejecuta también si falla: sin él, un error dejaría el botón bloqueado para siempre.

Apagar el botón evita el doble clic. No evita que la red falle **después** de guardar y la persona lo intente otra vez: contra eso protege el servidor, por ejemplo con un `unique` en la base.

## Que la lista se entere

El formulario no conoce la lista. Avisa con `alCrear`, y el padre decide:

```tsx
function Tienda() {
  const [version, setVersion] = useState(0);
  return (
    <main>
      <Alta alCrear={() => setVersion((v) => v + 1)} />
      <Lista key={version} />
    </main>
  );
}
```

Al cambiar la `key`, React crea una `Lista` nueva, que vuelve a pedir los datos.

**Qué cedes:** pedir la lista otra vez cuesta un viaje, y con este truco se pierde también lo escrito en el buscador. Añadir el producto a mano es inmediato, pero ignora lo que otros hayan cambiado.

**En la entrevista:** «Tu `POST` da 415. ¿Qué miras?» «La cabecera `Content-Type`: tiene que ser `application/json`».
