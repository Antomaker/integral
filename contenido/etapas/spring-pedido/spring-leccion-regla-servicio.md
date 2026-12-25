Otro encargo parecido al del reto: las butacas de un cine.

> **Reservar** recibe una persona y varias sesiones con sus butacas. Resta las butacas libres de cada sesión y guarda la reserva. Si en alguna no quedan, no se reserva nada. Dos personas no pueden llevarse la misma butaca.

Este es el primer intento. Compila y, leído deprisa, parece correcto:

```java
class SinButacas extends Exception { … }

@Modifying
@Query("update Sesion s set s.libres = s.libres - :n where s.id = :id")
int ocupar(@Param("id") Long id, @Param("n") int n);

public Long reservar(Long personaId, Map<Long, Integer> butacas) throws SinButacas {
    Reserva reserva = new Reserva(personas.findById(personaId).orElseThrow());
    for (Map.Entry<Long, Integer> pedida : butacas.entrySet()) {
        Sesion sesion = sesiones.findById(pedida.getKey()).orElseThrow();
        if (sesion.libres() < pedida.getValue()) {
            throw new SinButacas(sesion.pelicula());
        }
        sesiones.ocupar(pedida.getKey(), pedida.getValue());
        reserva.agregar(sesion, pedida.getValue());
    }
    return reservas.save(reserva).id();
}
```

`entrySet()` recorre el mapa dando cada pareja: `getKey()` es la sesión y `getValue()`, las butacas.

Se revisa con cuatro preguntas, siempre en el mismo orden.

## 1. ¿Quién abre la transacción?

Nadie. Falta `@Transactional` sobre `reservar`, que es el método al que llaman desde fuera.

## 2. ¿Qué la deshace?

`SinButacas` hereda de `Exception`: Spring **confirmaría** lo hecho. Pasa a heredar de `RuntimeException` y el `throws` sobra.

## 3. ¿Hay hueco entre mirar y tocar?

Sí: el `if` mira y `ocupar` resta después. La condición se muda al `update`:

```java
where s.id = :id and s.libres >= :n
```

## 4. ¿Alguien mira el resultado?

`ocupar` devuelve un número que se está tirando. El `if` pasa a preguntarle a él:

```java
if (sesiones.ocupar(pedida.getKey(), pedida.getValue()) == 0) {
    throw new SinButacas(sesion.pelicula());
}
```

Cuatro cambios pequeños. La primera falta se nota enseguida; las otras tres no dan ningún aviso al probar a mano, y por eso llegan a producción.
