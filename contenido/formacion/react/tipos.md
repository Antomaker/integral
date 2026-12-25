TypeScript añade tipos a JavaScript y avisa antes de ejecutar. En una pantalla que habla con Spring Boot sirve sobre todo para describir lo que manda la API.

```java
record ProductoVisto(Long id, String nombre, BigDecimal precio, LocalDate alta) {}
```

```ts
type Producto = { id: number; nombre: string; precio: number; alta: string };
```

Si escribes `p.nombres`, no compila: «Property 'nombres' does not exist on type 'Producto'. Did you mean 'nombre'?».

## Lo que cambia al viajar en JSON

| En Java | En JSON | Cuidado |
|---|---|---|
| `LocalDate` | texto: `"2026-12-01"` | No llega una fecha, llega un `string` |
| `BigDecimal` | número: `49.90` | En JavaScript es decimal binario: `0.1 + 0.2` no da `0.3`. El total lo calcula el servidor |
| `Long` | número | Por encima de 2⁵³ se altera: `9007199254740993` se lee como `9007199254740992` |

## Casos distintos, tipos distintos

```ts
type Carga =
  | { tipo: 'cargando' }
  | { tipo: 'listo'; productos: Producto[] }
  | { tipo: 'error'; mensaje: string };
```

Es la misma idea que `sealed interface` en Java. `carga.productos` no compila hasta que compruebas que `carga.tipo` es `'listo'`.

## El tipo no comprueba nada al ejecutar

`respuesta.json()` devuelve `any`: TypeScript se cree lo que le digas. Si la API cambia `precio` por `importe`, compila igual y la pantalla falla. Para comprobarlo de verdad hace falta validar al recibir, por ejemplo con la biblioteca Zod.

**Qué cedes:** escribes la forma del dato dos veces, en Java y en TypeScript, y se pueden separar. Hay herramientas que generan una desde la otra a partir de OpenAPI.

**En la entrevista:** «¿TypeScript evita que la API te mande datos mal?» «No. Los tipos desaparecen al compilar. En la frontera hay que validar».
