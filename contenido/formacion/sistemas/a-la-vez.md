Ana tiene el carrito abierto en el móvil y en el portátil, sin buena conexión. En uno añade una taza; en el otro, un libro. Cada cambio llega a una copia distinta. ¿Qué hay en el carrito?

## Gana el último

Cada escritura lleva la hora, y se queda la más reciente. Es lo que hace Cassandra. Es simple, y **tira la otra sin avisar**: Ana pierde la taza.

Además, «la más reciente» lo dice un reloj. Si el de una máquina va adelantado, gana aunque escribiera antes.

Vale cuando perder una da igual: la última conexión, la posición de un repartidor. No vale para un carrito.

## Darse cuenta

Para no perder nada hay que distinguir dos casos: «este cambio **conocía** al otro» y «ninguno sabía del otro». Cada copia lleva su cuenta de cambios, y el dato viaja con todas las cuentas. Es un **vector de versiones**:

```ts
type Version = Record<string, number>;

function incluye(a: Version, b: Version): boolean {
  return Object.entries(b).every(([nodo, veces]) => (a[nodo] ?? 0) >= veces);
}

function comparar(a: Version, b: Version) {
  if (incluye(a, b)) return incluye(b, a) ? 'igual' : 'a es nueva';
  return incluye(b, a) ? 'b es nueva' : 'a la vez';
}
```

| a | b | Resultado |
|---|---|---|
| `{ x: 2 }` | `{ x: 1 }` | a es nueva: b sobra |
| `{ x: 1 }` | `{ x: 1, y: 1 }` | b es nueva |
| `{ x: 2 }` | `{ x: 1, y: 1 }` | **a la vez**: hay conflicto |

## Y entonces, ¿qué?

La base guarda las dos y alguien las junta. Para un carrito, la unión: taza y libro. Tiene su trampa: si Ana **quitó** algo en un lado, la unión lo devuelve. Por eso los borrados también se apuntan.

Hay tipos de datos pensados para juntarse siempre igual, en cualquier orden: los **CRDT**. Un contador, por ejemplo, guarda lo que sumó cada copia.

## O no llegar ahí

Si todas las escrituras de un carrito pasan por el mismo sitio, no hay conflicto. Es lo que da una primaria, y para una tienda suele ser lo mejor.

**Qué cedes:** detectar conflictos obliga a decidir qué hacer con ellos, y eso lo sabe el negocio, no la base.

**En la entrevista:** «¿Qué problema tiene *last write wins*?» «Pierde escrituras confirmadas en silencio, y depende de relojes que no coinciden».
