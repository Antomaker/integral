La taza sale en la portada. La miran cien personas por segundo, y cien veces por segundo la base busca **la misma fila** para contestar **lo mismo**.

El índice hace que cada búsqueda sea rápida. Pero la mejor búsqueda es la que no se hace.

Una **caché** es una copia de la respuesta, guardada más cerca de quien pregunta. Si la copia sirve durante un minuto, en ese minuto llegan 6.000 visitas y la base trabaja **una** vez.

## Dónde puede estar

| Dónde | Qué evita | Quién la comparte |
|---|---|---|
| En el navegador | el viaje entero | nadie más |
| En una CDN, cerca del cliente | llegar a tu servidor | todos los de esa zona |
| En la memoria de tu programa | ir a la base | solo ese servidor |
| En un servidor aparte, como Redis | ir a la base | todos tus servidores |

Cuanto más cerca del cliente, más trabajo ahorra y **menos control tienes** sobre la copia.

## ¿Qué merece una copia?

Tres preguntas, y hacen falta los tres síes:

1. ¿Se **lee mucho** más de lo que cambia?
2. ¿Se puede ver **un poco viejo** sin que pase nada?
3. ¿Es **lo mismo para todos**?

El nombre de la taza: sí a todo. El saldo de una tarjeta: no a la segunda. El carrito de Ana: no a la tercera, y si lo guardas con mala clave, Luis verá el carrito de Ana.

## A dónde vas

1. **Acierto y fallo**: el camino de ida y vuelta.
2. **El dato viejo**: cuánto tiempo vale una copia.
3. **Borrar a tiempo**: qué hacer cuando cambia.
4. **La avalancha**: cuando todos preguntan a la vez.
5. **Las copias que no son tuyas**: navegador y CDN.

## Lo que cedes

Desde hoy hay **dos sitios** con el mismo dato, y a veces no dirán lo mismo. Antes de añadir una caché, mira si falta un índice: ese no miente nunca.
