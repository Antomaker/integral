La comprobación de la tienda mira la base en `/salud/viva`. La última vez que cayó la base, reiniciaron todas las copias a la vez. Arréglala y añade la que falta:

- **`GET /salud/viva`**: `200` siempre. Da igual cómo estén las piezas.
- **`GET /salud/lista`**: pregunta a todas las piezas y contesta un `Informe`.
  - `fallan`: los nombres de **todas** las que no responden, en el orden de la lista.
  - `lista`: `false` solo si falla alguna **imprescindible**.
  - Código `200` si está lista y `503` si no.

Una pieza que lanza una excepción al preguntarle es una pieza que no responde.
