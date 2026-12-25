Dentro de un año alguien leerá tu código y preguntará: «¿por qué no hay caché aquí?». Quizá seas tú. El código dice **qué** se hizo. No dice qué se descartó, ni por qué.

Si nadie lo sabe, pasa una de dos: se respeta por miedo, o se deshace y se vuelve a tropezar.

Una decisión se apunta en una página. Se llama **ADR** (*architecture decision record*):

> **7. Los correos van por una cola**
>
> **Estado**: aceptada, 11 de diciembre.
>
> **Contexto**: en rebajas llegan 1.000 pedidos por segundo y atendemos 300. El correo tarda más que el pedido. Somos tres personas.
>
> **Decisión**: el correo se apunta en una cola con tope y lo manda otro programa.
>
> **Descartado**: más copias, porque llegan tarde al pico. Mandarlo dentro del pedido, porque si el correo falla, falla la venta.
>
> **Qué cedemos**: el correo puede tardar diez minutos y llegar dos veces. Hay un programa más que vigilar.
>
> **Qué nos haría cambiar**: si el correo lleva un código que hace falta para pagar.

{{paso 5}}

## Las dos líneas que valen

- **Qué cedemos.** Si no hay nada, no has mirado bien, o no era una decisión.
- **Qué nos haría cambiar.** Convierte una opinión en algo que se puede revisar. Cuando pase eso, se vuelve a decidir, y no es que alguien se equivocara.

No se borran. Si cambia, se escribe otra que dice «sustituye a la 7».

## No todo merece una

Las que son **caras de deshacer**: qué base, qué viaja entre servicios, dónde corre. El nombre de una carpeta, no. Lo que se deshace en una tarde se decide en cinco minutos.

## Lo que has construido

Una tienda que guarda bien, contesta, aguanta, protege y se puede cambiar. En cada pieza has tenido que soltar algo: velocidad por seguridad, sencillez por aguante, espacio por tiempo.

Eso no se acaba. **No hay arquitecturas buenas; las hay adecuadas a lo que necesitas hoy**, hechas por alguien que sabe decir qué cedió.
