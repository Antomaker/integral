El TTL es una red: limita cuánto dura el error. Pero cuando el cambio lo haces **tú**, sabes el momento exacto. No hace falta esperar: se borra la copia.

{{paso 4}}

```java
public void cambiarPrecio(Long id, BigDecimal precio) {
    catalogo.cambiarPrecio(id, precio);   // 1. la base
    copias.remove(id);                    // 2. fuera la copia
}
```

El siguiente que pregunte fallará, irá a la base y traerá el precio nuevo. A esto se le llama **invalidar**.

## El orden importa

Al revés parece igual y no lo es:

| | Tú | Una visita |
|---|---|---|
| 1 | borras la copia | |
| 2 | | no hay copia: lee de la base **19,90** |
| 3 | | guarda 19,90 en la caché |
| 4 | cambias la base a 24 | |

La copia vieja ha vuelto y nadie la volverá a borrar. Primero la base, después la copia.

## ¿Borrar o escribir la nueva?

Se puede guardar el precio nuevo en la caché en vez de borrar. Pero si dos personas cambian el precio a la vez, los dos guardados pueden llegar en distinto orden a la base y a la caché, y se quedan distintas. Borrar no tiene ese problema: la copia siempre sale de la base.

## Y aun así, TTL

Invalidar falla sin avisar: alguien cambia el precio con un `update` a mano, otro servidor tiene su propia copia, la caché no responde justo entonces. **Invalidar es para acertar; el TTL, para cuando no aciertas.** Se ponen los dos.

## Lo que cedes

Todo el código que cambie un producto tiene que acordarse de borrar. Por eso conviene que haya un solo camino para cambiarlo.
