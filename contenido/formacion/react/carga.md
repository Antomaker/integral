Una petición pasa por varios momentos, y la pantalla tiene que decir algo en todos.

El primer intento suele ser este:

```tsx
const [productos, setProductos] = useState<Producto[]>([]);
const [cargando, setCargando] = useState(true);
const [error, setError] = useState<string>();
```

Permite combinaciones sin sentido, como `cargando` con `error` a la vez. Y mientras carga, la lista vacía se confunde con «no hay productos».

## Un solo estado

```tsx
type Carga =
  | { tipo: 'cargando' }
  | { tipo: 'listo'; productos: Producto[] }
  | { tipo: 'error'; mensaje: string };

const [carga, setCarga] = useState<Carga>({ tipo: 'cargando' });
```

Ahora solo existe un caso cada vez, y la pantalla los recorre:

```tsx
{carga.tipo === 'cargando' && <p>Cargando…</p>}
{carga.tipo === 'error' && <p role="alert">{carga.mensaje}</p>}
{carga.tipo === 'listo' && carga.productos.length === 0 && <p>No hay productos con ese nombre.</p>}
{carga.tipo === 'listo' && (
  <ul>
    {carga.productos.map((p) => <li key={p.id}>{p.nombre}: {p.precio} €</li>)}
  </ul>
)}
```

## Los cuatro casos

| Caso | Qué necesita quien mira |
|---|---|
| Cargando | Saber que está en marcha |
| Vacío | Saber que ha funcionado y no hay nada |
| Error | Saber qué pasó y poder reintentar |
| Datos | Los datos |

`role="alert"` hace que un lector de pantalla lea el mensaje cuando aparece.

**Qué cedes:** defines un tipo antes de pintar nada. A cambio, el compilador no te deja leer `productos` mientras carga.

**En la entrevista:** si te piden una pantalla con datos en una prueba técnica, enseña los cuatro casos. Muchas entregas solo traen el último.
