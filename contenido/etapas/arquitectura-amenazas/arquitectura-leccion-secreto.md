Lo más corriente no es un ataque brillante. Es una clave en un repositorio: un `application.properties` con la contraseña de la base, subido un viernes con prisa.

Borrarla en el siguiente commit **no sirve**. Git guarda la historia, y hay programas que leen los repositorios públicos sin parar, buscando justo eso.

Desde que se publica, la clave **ya no es secreta**. Solo hay un arreglo: que deje de abrir.

{{paso 3}}

## El orden, con calma

1. **Cambiar la clave** (*rotarla*). Antes que averiguar nada.
2. **Mirar qué se ha hecho** con la vieja, desde que se filtró.
3. **Averiguar cómo salió**, y cerrar ese camino.

## Cambiarla sin cortar el servicio

Si la cambias de golpe, la web sigue usando la vieja y se cae. Durante un rato tienen que valer **las dos**:

1. Se crea la nueva. Valen las dos.
2. Los programas pasan a la nueva.
3. Se apaga la vieja.

Si nunca lo has ensayado, el día de la fuga tendrás que elegir entre dejar la puerta abierta o cerrar la tienda.

## Que duela menos

- **Fuera del código**: en una variable de entorno o un gestor de secretos.
- **Una por programa.** Si se filtra la de los informes, solo abre lo de los informes.
- **Con lo justo**: el menor privilegio que ya conoces.
- **Que caduquen solas.** Una que dura una hora casi no da tiempo a usarla.

## Una confusión cara

Cifrar el disco protege si alguien **se lleva el disco**. A quien entra con una clave buena, la base le descifra los datos con toda amabilidad.

## Lo que cedes

Un gestor de secretos es otra pieza, y si no responde, nada arranca. Y cada clave separada es una más que rotar.
