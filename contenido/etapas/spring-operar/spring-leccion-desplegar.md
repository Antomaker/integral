Hay dos copias de la tienda y una versión nueva. Si las paras las dos y enciendes las nuevas, la tienda cierra un rato. De una en una, no:

1. Se enciende una copia nueva. Todavía no le llega nadie.
2. Contesta que está **lista**. Empieza a recibir clientes.
3. A una vieja se le dice que cierre. Deja de recibir, **termina lo que tenía a medias** y se apaga.
4. Se repite con la otra.

{{paso 5}}

Si la nueva nunca dice que está lista, se para ahí: las viejas siguen atendiendo. Por eso la respuesta de «lista» tiene que ser honesta.

## Durante un rato conviven las dos

Y comparten **la misma base**. Si la nueva cambia el nombre de una columna, la vieja deja de funcionar en ese instante.

Se hace en dos viajes:

1. **Añadir** lo nuevo sin quitar lo viejo. Las dos versiones funcionan.
2. Cuando ya no queda ninguna vieja, **quitar** lo que sobra.

Dos publicaciones en vez de una. Es el precio de no cerrar.

## Los cambios de la base, en archivos

```
V1__crear_productos.sql
V2__crear_pedidos.sql
V3__anadir_version.sql
```

Un programa como **Flyway** mira cuáles ha ejecutado ya esa base y ejecuta las que faltan, en orden. Están en git, junto al código que las necesita. Uno ya ejecutado **no se toca**: se escribe otro.

Nada de dejar que JPA cambie las tablas por su cuenta en la base de verdad: no hay quien revise lo que va a hacer.

## Que lo haga una máquina

En cada cambio: compilar, pasar las pruebas, construir la imagen, publicarla. Si algo está en rojo, no sigue. Se llama **integración continua**.

Y siempre, la marcha atrás ensayada: la imagen anterior, con su etiqueta. Si añadiste sin quitar, la base también vale para ella.

## Lo que cedes

Más pasos y versiones que conviven. Para una web que usan diez personas en horario de oficina, cerrar dos minutos por la noche es más barato y no tiene nada de malo.
