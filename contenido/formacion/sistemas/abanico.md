Tu página pide datos a 100 servicios a la vez y espera a todos. Cada uno es rápido el 99 % de las veces. ¿Cuántas páginas salen lentas?

**El 63 %.** Basta con que uno se retrase para que esperes, y con cien intentos lo raro es que no se retrase ninguno.

```text
una página rápida = 0,99 × 0,99 × … (100 veces) = 0,37
una página lenta  = 1 - 0,37 = 0,63
```

| Servicios a la vez | Páginas lentas (simuladas) |
|---|---|
| 1 | 1,0 % |
| 10 | 9,7 % |
| 100 | 63,3 % |

Por eso se vigila el **p99** y no solo la media. Lo que es raro para un servicio es lo normal para quien los usa todos.

## Qué hacer

1. **Pedir a menos.** Junta llamadas o guarda el resultado ya montado.
2. **Poner un límite de tiempo** y enseñar la página sin esa parte. Sin las opiniones, la taza se sigue vendiendo.
3. **Pedir dos veces.** Si no ha contestado en lo que suele tardar, mandas la misma petición a otra copia y te quedas con la primera respuesta. Se llama petición de cobertura (*hedged request*).

La tercera la simulamos: respuestas normales por debajo de 15 ms y la segunda petición a los 20. Las páginas lentas bajan del 63 % al **1 %**, con un **1 %** más de llamadas.

## Cuándo no

- Si la operación **cambia algo**, dos peticiones pueden ser dos cobros. Solo sirve si repetir no hace daño.
- Si todo va lento porque **no hay capacidad**, añades trabajo a quien no puede con el que tiene. Pon un tope a cuántas segundas peticiones se mandan.
- Si las dos copias comparten el problema. La simulación supone que cada retraso es independiente; en la realidad a menudo no lo es.

**Qué cedes:** algo más de carga y un código más difícil de seguir. Empieza siempre por pedir a menos servicios.

**En la entrevista:** «Cada servicio cumple su p99 y la página va lenta. ¿Cómo puede ser?» «Porque la página espera al más lento de muchos. Con cien, el 1 % de cada uno se convierte en el 63 %».
