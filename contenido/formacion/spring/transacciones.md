Confirmar un pedido son dos cambios: restar del stock y guardar el pedido. Si el segundo falla, el primero tiene que deshacerse.

```java
@Service
class ServicioPedidos {

    @Transactional
    public void confirmar(Long producto, int unidades) {
        stock.restar(producto, unidades);
        pedidos.guardar(producto, unidades);   // si esto lanza, el stock vuelve
    }
}
```

Al entrar se abre la transacción. Si el método termina, `commit`. Si lanza una `RuntimeException`, **`rollback`**: se deshace todo.

Ojo: con una excepción *checked*, por defecto **no** se deshace. Se pide con `rollbackFor`.

## Dónde va

En el **servicio**. «Todo o nada» es una regla del negocio, no de la web ni de una sola tabla.

Para métodos que solo leen, `@Transactional(readOnly = true)` permite a Hibernate ahorrarse trabajo.

## La trampa del proxy

Spring envuelve tu objeto en otro que abre y cierra la transacción. Pero si un método llama a otro **de la misma clase**, la llamada no pasa por el envoltorio:

```java
public void todos() {
    confirmar(1L, 2);     // this.confirmar: SIN transacción nueva
}
```

Compila y parece funcionar. La solución es mover `confirmar` a otro bean.

**Qué cedes:** una transacción abierta ocupa una conexión y bloquea filas. No llames dentro a un servicio externo que puede tardar segundos.
