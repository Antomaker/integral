Hay pruebas pequeñas y grandes, y ninguna sustituye a la otra:

| Tamaño | Qué usa | Tarda | Descubre |
|---|---|---|---|
| **Unidad** | una clase, con dobles | milisegundos | una regla mal escrita |
| **Integración** | la base de verdad, o el controlador | segundos | una consulta mal escrita, una ruta que no casa |
| **De punta a punta** | la tienda entera, como un cliente | minutos | que las piezas no encajan |

{{paso 5}}

**Muchas abajo, pocas arriba.** Las grandes dan más seguridad, pero tardan, y cuando fallan no dicen dónde. Las pequeñas dicen el sitio exacto.

## En qué nivel va cada cosa

Una regla se prueba en el nivel **más bajo** donde se pueda ver:

- «Desde 50 €, envío gratis» → unidad.
- «Un JSON mal escrito contesta `400`» → el controlador.
- «La resta de existencias no deja vender de más» → la base de verdad. Un doble no sabe de transacciones.
- «Se puede comprar una taza» → una, de punta a punta.

## La que falla a veces

Pasa en tu máquina y falla en otra, o los martes. Casi siempre es porque usa algo que no controla: el reloj, el azar, la red, o el orden en que van las demás.

Una prueba así es **peor que ninguna**. En un mes, todo el mundo la ignora, y el día que falle de verdad también la ignorarán. Se arregla o se borra.

## Cuándo se pasan

En cada cambio, solas, antes de que entre en la rama de todos. Si hay que acordarse de pasarlas, no existen.

## Lo que cedes

Tiempo ahora, a cambio de tiempo después. En un programa que vas a tirar la semana que viene, quizá no compense. En uno que va a cambiar durante años, se paga solo.
