¿Cuánta caché hace falta? Menos de lo que parece, porque la popularidad está mal repartida: unos pocos productos se llevan casi todas las visitas.

Lo simulamos con 10.000 productos. El segundo se pide la mitad que el primero; el tercero, un tercio. Ese reparto se llama **Zipf** y se parece al de muchas webs.

| Sitio para | Del catálogo | LRU acierta | Lo mejor posible |
|---|---|---|---|
| 100 | 1 % | 39 % | 53 % |
| 200 | 2 % | 47 % | 60 % |
| 500 | 5 % | 59 % | 69 % |
| 1.000 | 10 % | 68 % | 76 % |
| 2.000 | 20 % | 77 % | 84 % |

La última columna es una caché que supiera de antemano cuáles son los más pedidos y guardara justo esos.

## Leer la tabla

- Con el **1 %** del catálogo ya contestas a cuatro de cada diez.
- Cada vez que **doblas** el tamaño ganas unos 8 o 9 puntos. El primer gigabyte vale mucho más que el décimo.
- Entre LRU y lo mejor hay de 7 a 14 puntos. Cambiar de política puede darte lo mismo que doblar la memoria.

## Mira los fallos, no los aciertos

Pasar del 90 % al 95 % suena a poco. Para la base de datos es **la mitad** de trabajo: antes le llegaban 10 de cada 100 y ahora 5.

Y al revés: si tu base solo aguanta porque la caché acierta el 95 %, el día que la caché se vacíe recibirá veinte veces más. Qué hacer entonces está en la etapa «No preguntar dos veces» de la tienda.

## Cómo se decide

1. Mide los aciertos con tu tráfico. `INFO stats` en Redis da `keyspace_hits` y `keyspace_misses`.
2. Dobla el tamaño y vuelve a medir.
3. Para cuando los puntos que ganas cuesten más que lo que ahorran.

**Qué cedes:** más memoria son más aciertos y más dinero, y cada vez rinde menos. Si tus claves se piden todas por igual, una caché pequeña apenas ayuda.

**En la entrevista:** «¿Qué tamaño le das a la caché?» «Empiezo por los datos más pedidos, mido la tasa de fallos y doblo mientras compense. Lo que importa es cuánto le quito a la base».
