Se dibuja qué hay y **qué viaja** entre las piezas. Cuatro cosas bastan:

| Qué | En la tienda |
|---|---|
| Quién está fuera | el cliente, el banco |
| Qué programas hay | la web, la API, el que manda correos |
| Dónde se guardan datos | la base, la caché, las copias de seguridad |
| Qué viaja | cada flecha, con su contenido |

Después, la línea más importante: la **frontera de confianza**. Pasa por donde una flecha va de algo que no controlas a algo que sí.

{{paso 1}}

Al otro lado de la línea **todo puede ser mentira**: el precio, el número de cliente, la cabecera que dice de dónde vienen. Por eso cada flecha que la cruza necesita su control.

## Las fronteras que no se ven

- Entre tu API y **el banco**: un mensaje que dice «pagado» ¿es del banco?
- Entre tu código y **sus bibliotecas**: las ha escrito otra persona y corren con tus permisos.
- Entre la web y **su base**: si entran en la web, ¿la base se fía de ella en todo?

## Empieza por lo que duele

Antes de mirar flechas, una lista corta de lo que no puede pasar:

- Que se lean las contraseñas o los datos de pago.
- Que alguien compre a precio cambiado.
- Que la tienda no abra en Navidad.

Cada amenaza se medirá contra esa lista. Una que no toca ninguno de los tres puede esperar.

## Lo que cedes

El dibujo envejece. Uno de hace un año describe una tienda que ya no existe. Mejor uno sencillo que se corrige en cada cambio que uno perfecto que nadie abre.
