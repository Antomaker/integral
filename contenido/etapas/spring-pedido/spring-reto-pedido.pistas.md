**Empieza por las flechas.** Dibuja quién lleva el número de quién: `pedidos` lleva el de cliente; `lineas`, el de pedido y el de producto. Donde está la columna va `@ManyToOne`. Son tres.

Ve en orden: primero `Linea`, después `Pedido`, y al final `agregar` y `total`.
---
**Las dos clases son entidades.** Cada una necesita `@Entity`, `@Table`, su `id` generado y su constructor vacío `protected`. En los tres `@ManyToOne` van `fetch` y `optional`, y debajo la columna con `@JoinColumn`.
---
**La lista del pedido.** `@OneToMany` con dos cosas: `mappedBy`, que es el nombre del **campo** de `Linea` que apunta al pedido, y la cascada que hace que guardar el pedido guarde sus líneas.
---
**Casi el código.**

- El constructor de `Linea` comprueba la cantidad y copia el precio: `this.precio = producto.precio();`.
- En `agregar`: `lineas.add(new Linea(this, …))`.
- En `total`, empieza en `BigDecimal.ZERO` y recuerda que `add` devuelve un número nuevo: hay que asignarlo. Cada línea vale `precio.multiply(BigDecimal.valueOf(cantidad))`.
