React es JavaScript. Estas cuatro piezas salen en casi todas las pantallas; si las lees con soltura, el resto se entiende.

```js
const productos = [
  { id: 1, nombre: 'Teclado', precio: 49.9 },
  { id: 2, nombre: 'Ratón', precio: 19.5, nota: 'Sin cable' },
];
```

## Transformar sin modificar

```js
const baratos = productos.filter((p) => p.precio < 30).map((p) => p.nombre);
// [ 'Ratón' ]
```

`filter` elige y `map` convierte. Los dos devuelven una lista **nueva**, como los streams de Java. La original sigue igual.

## Copiar cambiando un campo

```js
const rebajado = { ...productos[0], precio: 40 };
console.log(rebajado.precio, productos[0].precio); // 40 49.9
```

Los tres puntos copian los campos, y lo que escribes detrás los sustituye. Importa porque React compara referencias: `a === { ...a }` es `false`. Un objeto nuevo es la señal de que algo cambió.

## Sacar lo que necesitas

```js
const [primero, ...resto] = productos;
const { nombre, precio } = primero;
```

## Lo que puede faltar

```js
primero?.nota ?? 'Sin nota' // 'Sin nota'
```

- `?.` se detiene si lo de la izquierda es `null` o `undefined`, en vez de fallar.
- `??` pone un valor solo en esos dos casos. `||` también sustituye el `0` y el texto vacío: `0 || 5` da `5`, y `0 ?? 5` da `0`.

**Qué cedes:** copiar crea objetos de más. A cambio, saber si algo cambió es comparar dos referencias, no recorrer el contenido.

**En la entrevista:** «¿Diferencia entre `||` y `??`?» «`||` descarta cualquier valor falso, también el 0. `??` solo `null` y `undefined`».
