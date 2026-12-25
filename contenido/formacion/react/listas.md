Para pintar varios elementos se convierte la lista con `map`:

```tsx
<ul>
  {productos.map((p) => <li key={p.id}>{p.nombre}: {p.precio} €</li>)}
</ul>
```

## Para qué sirve `key`

Le dice a React **cuál es cada elemento** de una pintada a la siguiente. Sin ella avisa en la consola: «Each child in a list should have a unique "key" prop».

La key sale del dato, normalmente su `id`. Con la posición en la lista el aviso desaparece, pero el fallo no. Lo probamos con una fila `a` que tiene un campo donde alguien escribió «de a», y añadimos otra fila delante:

| `key` | El texto «de a» queda en |
|---|---|
| la posición | la fila **nueva** |
| el propio dato | la fila `a` |

Con la posición, el primero sigue siendo «el 0» y conserva lo que tenía escrito, aunque ahora sea otro.

## Mostrar según el caso

```tsx
{productos.length === 0 && <p>No hay productos con ese nombre.</p>}
```

Cuidado con poner un número a la izquierda. `{productos.length && <Lista />}` con la lista vacía pinta un **0** en la pantalla. Escribe una comparación.

Para elegir entre dos cosas: `{enviando ? 'Guardando…' : 'Guardar'}`.

## Filtrar

La lista filtrada se calcula al pintar, no se guarda:

```tsx
const visibles = productos.filter((p) => p.nombre.includes(texto));
```

Vale para listas cortas que ya tienes enteras. Si son miles, filtra y pagina el servidor.

**Qué cedes:** calcular en cada pintada repite trabajo. Con unos cientos de elementos no se nota; mide antes de complicarlo.

**En la entrevista:** «¿Por qué no usar el índice como key?» «Porque identifica la posición, no el dato. Si se insertan o reordenan filas, el estado se queda en la fila equivocada».
