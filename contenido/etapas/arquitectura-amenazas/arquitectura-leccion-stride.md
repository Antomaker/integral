Ante una flecha, la mente va a lo que ya conoce. **STRIDE** obliga a pasar por seis preguntas:

| | Amenaza | En `POST /pedidos` | Lo que la frena |
|---|---|---|---|
| **S** | Suplantar (*spoofing*) | comprar como Ana | contraseña, token |
| **T** | Alterar (*tampering*) | cambiar el precio por el camino | HTTPS, firma, precio de la base |
| **R** | Negarlo (*repudiation*) | «yo no pedí eso» | registro de lo que pasa |
| **I** | Revelar (*information disclosure*) | ver el pedido de otro | comprobar que es suyo, DTO |
| **D** | Tumbar (*denial of service*) | un millón de pedidos | límites, colas |
| **E** | Subir de nivel (*elevation of privilege*) | un cliente que actúa como `ADMIN` | permisos en cada ruta |

{{paso 2}}

Fíjate en la última columna. Casi todas las conoces: son las etapas que has hecho. STRIDE no inventa defensas. Te dice **cuál falta**.

## Cómo se usa

Por cada flecha que cruza una frontera, las seis letras, y una frase concreta en cada una. «Puede haber suplantación» no sirve. «Alguien con el token de Ana compra con su tarjeta guardada» sí: se entiende, y se puede comprobar si está resuelto.

Y vale contestar «aquí no aplica». Lo que no vale es no haberlo mirado.

## Una defensa no cubre dos letras

HTTPS impide que alguien lea o cambie la petición **por el camino**. No impide que la mande mal quien está en el extremo. Es el malentendido más corriente: «vamos por HTTPS, es segura».

## Lo que cedes

Una lista larga da sensación de trabajo hecho. Si de veinte amenazas no sale ninguna tarea con nombre y fecha, has hecho un documento.
