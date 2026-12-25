Escribe las pruebas de un envío que cumple esto:

- Un total **menor que 50 €** paga **5 €**.
- Desde **50 €**, incluidos, es **gratis**.
- Un total de 0 € es válido, y paga los 5 €.
- Un total **negativo** lanza `IllegalArgumentException`.

El taller pasará tus pruebas contra un envío correcto, y después contra **seis con un fallo escondido**. Con el correcto no puede fallar ninguna. Con cada uno de los otros, al menos una.

Prueba siempre con `envio`, que ya está. Comprueba el tipo de la excepción, no su mensaje: el enunciado no dice cuál es.
