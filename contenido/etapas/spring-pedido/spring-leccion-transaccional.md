`@Transactional` encima de un método significa: todo lo que pase aquí dentro es **una sola transacción**.

```java
@Transactional
public Long confirmar(…) {
    // descontar, descontar, guardar
}
```

- Si el método **termina**, Spring hace `commit`.
- Si el método **lanza una `RuntimeException`**, hace `rollback`: la base queda como antes de empezar.

{{paso 4}}

No hay que capturar nada ni devolver las tazas a mano. Solo hay que **lanzar**.

## Primera trampa: la excepción que no deshace

En Java hay dos familias, y Spring las trata distinto:

- **`extends RuntimeException`**: no estás obligado a declararla con `throws`. Spring **deshace**.
- **`extends Exception`**: Java te obliga a poner `throws`. Spring **confirma lo hecho**.

La segunda sorprende a casi todo el mundo. Si `SinExistencias` hereda de `Exception`, el cliente ve un error y las tazas **se quedan descontadas**.

Lo más simple es que tus errores de negocio hereden de `RuntimeException`. Si no puedes cambiar la clase, se dice en la anotación: `@Transactional(rollbackFor = Exception.class)`.

## Segunda trampa: atrapar el error

```java
try {
    descontarTodo(carrito);
} catch (SinExistencias e) {
    // «ya lo miraré»
}
```

Si lo capturas **dentro** del método y sigues, el método termina bien y Spring confirma. Para él no ha pasado nada.

## Para leer

`@Transactional(readOnly = true)` avisa de que el método solo lee. Deja clara tu intención y permite ahorrar trabajo, pero es un aviso: no lo uses como protección.

## Lo que cedes

Mientras la transacción está abierta ocupa una conexión y bloquea las filas que ha cambiado. No llames dentro a otro servicio por internet: si tarda 10 segundos, otros clientes esperan 10 segundos.
