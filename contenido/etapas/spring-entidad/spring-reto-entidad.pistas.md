**Ve en orden, de fuera adentro:** la clase, el `id`, las columnas, el constructor vacío y, al final, `cambiarPrecio`.

Prueba tu código después de cada paso. Los primeros fallos serán normales: aún falta el resto.
---
**La clase y el `id`.** Encima de la clase van dos anotaciones: una dice que se guarda y otra dice en qué tabla. Encima de `id`, otras dos: cuál es la clave y quién la genera (`GenerationType.IDENTITY`).
---
**Los campos.** `nombre` y `precio` son obligatorios: `@Column(nullable = false)`. El precio, además, tiene 10 cifras y 2 decimales: `precision` y `scale`.

Los dos campos tienen que perder el `final`. Sin eso, ni el constructor vacío ni `cambiarPrecio` compilan.
---
**Casi el código.**

- `protected Producto() { }`, además del constructor que ya tienes.
- En `cambiarPrecio`, la misma comprobación del precio que hay en el constructor y después `this.precio = nuevo;`.
- El constructor puede llamar a `cambiarPrecio(precio)` en lugar de repetir la regla.
