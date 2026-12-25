En la base de datos, el pedido 1 dice `cliente_id: 1`. Para saber que es Ana escribiste un `join`. En Java no quieres manejar números sueltos: quieres escribir esto.

```java
pedido.cliente().nombre()
```

Son dos formas de decir lo mismo. La tabla apunta con **un número**; el objeto apunta con **una referencia**. JPA traduce entre las dos, igual que ya traduce tu clase `Producto` a una fila.

## Lo que falta para vender

Guardar un producto era una sola orden. Confirmar una compra son varias:

1. Buscar al cliente.
2. Descontar las existencias de cada producto.
3. Guardar el pedido y sus líneas.

Si la tercera falla, las dos primeras no deben quedar hechas. En SQL lo resolviste con `begin` y `commit`. Aquí lo hará `@Transactional`, que es más cómodo y tiene **tres trampas** que conviene conocer antes de usarlo en serio.

## A dónde vas

1. **Muchos pedidos, un cliente**: la referencia que sustituye al número.
2. **El pedido y sus líneas**: guardar una cosa y que se guarden todas.
3. **Cuándo se lee cada parte**: una consulta o cuatro.
4. **El servicio**: dónde vive la regla de negocio.
5. **Todo o nada**: qué deshace la transacción y qué no.
6. **La última taza**: dos clientes a la vez.

Hay dos retos: unir las clases y confirmar el pedido con Spring de verdad.

## Lo que cedes

Navegar entre objetos es cómodo porque **esconde las consultas**. Una línea inocente puede ir cien veces a la base. Por eso primero aprendiste SQL.
