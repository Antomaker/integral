Un **componente** es una función que recibe datos y devuelve lo que se ve. Su nombre empieza por mayúscula.

```tsx
import type { ReactNode } from 'react';

type Props = { titulo: string; precio: number; children?: ReactNode };

export function Tarjeta({ titulo, precio, children }: Props) {
  return (
    <article>
      <h2>{titulo}</h2>
      <p>{precio.toFixed(2)} €</p>
      {children}
    </article>
  );
}
```

Lo que parece HTML es **JSX**. Entre llaves va cualquier expresión de JavaScript.

## Usarlo

```tsx
export function Escaparate() {
  return (
    <>
      <Tarjeta titulo="Teclado" precio={49.9} />
      <Tarjeta titulo="Ratón" precio={19.5}>
        <strong>Últimas unidades</strong>
      </Tarjeta>
    </>
  );
}
```

- Los datos que recibe se llaman **props**. Bajan de padre a hijo y el hijo no las cambia.
- Lo que escribes entre la apertura y el cierre llega en `children`.
- `<>…</>` agrupa sin añadir un elemento a la página.

## Diferencias con HTML

`class` se escribe `className`, `for` se escribe `htmlFor`, y todas las etiquetas se cierran: `<input />`.

El texto entre llaves **no se interpreta como HTML**. Si un producto se llama `<script>`, se ven esos caracteres y no se ejecuta nada. `dangerouslySetInnerHTML` quita esa protección: de ahí el nombre.

## Cuándo dividir

Cuando un trozo se repite, o cuando el componente hace dos cosas. No antes: diez archivos de tres líneas se siguen peor que uno de treinta.

**Qué cedes:** la estructura y la lógica van en el mismo archivo. A cambio, para cambiar una pieza miras un solo sitio.

**En la entrevista:** «¿Qué son las props?» «Los parámetros del componente. Son de solo lectura: si un dato cambia, lo cambia quien lo tiene».
