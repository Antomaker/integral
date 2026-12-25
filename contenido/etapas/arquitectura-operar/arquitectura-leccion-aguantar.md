Llega más de lo que cabe. Hay tres respuestas, y se suelen combinar:

| | Qué se hace | Quién paga |
|---|---|---|
| **Esperar** | a una cola, y se atiende después | el cliente, con tiempo |
| **Decir que no** | `429` o `503` enseguida | el cliente, que se va o vuelve |
| **Crecer** | más copias | tú, con dinero |

{{paso 2}}

## Esperar: no todo corre prisa

Cobrar corre prisa. El correo, la factura y avisar al almacén, no. Se apuntan en una **cola** y otro programa los hace a su ritmo. El cliente ve «recibido» enseguida.

La cuenta que hay que hacer: en tres minutos se juntaron 126.000. Cuando el pico acaba, atiendes 300 y siguen llegando 100, así que la vacías a 200 por segundo. Tarda **más de diez minutos**. ¿Vale para un correo? Sí. ¿Para un pago? No.

## Decir que no: mejor a unos que a todos

Una cola sin tope es la fila que tiró la tienda. **Toda cola tiene un máximo**, y cuando se llena se rechaza.

Un `503` inmediato con `Retry-After: 30` es mejor que un minuto de espera y un error. Quien lo recibe puede hacer algo.

## Crecer: llega tarde

Añadir copias solas cuando sube la carga suena a solución completa. Pero hay que darse cuenta, encenderlas y esperar a que estén listas. **El pico ya ha llegado.** Sirve para una mañana larga, no para un golpe de un minuto. Ese lo aguanta la cola.

Y crece lo que se puede multiplicar. Diez copias de la tienda preguntan diez veces más a **la misma base**: puedes haber movido el problema.

## Saber soltar lastre

Si algo hay que dejar caer, que lo elijas tú. Las recomendaciones, las opiniones y el buscador fino se apagan. El carrito y el pago, no.

## Lo que cedes

Con cola, «recibido» ya no quiere decir «hecho», y hay que enseñarlo así. Los mensajes pueden llegar dos veces: otra vez la idempotencia. Y si nadie mira cómo crece la cola, un día tiene tres horas de retraso.
