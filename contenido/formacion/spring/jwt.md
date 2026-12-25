HTTP no recuerda quién eres. Un **JWT** es un pase firmado que el cliente enseña en cada petición.

Son tres partes unidas con puntos: `cabecera.contenido.firma`.

```json
{ "sub": "ana", "role": "USER", "exp": 1765500000 }
```

## Se lee, pero no se toca

El contenido va en **Base64**, que no es cifrar: **cualquiera puede leerlo**. Nunca pongas ahí una contraseña.

Lo que protege es la **firma**, calculada con una clave que solo tiene el servidor. Si alguien cambia `USER` por `ADMIN`, la firma ya no cuadra y recibe un `401`.

## Cómo viaja

```http
GET /api/pedidos
Authorization: Bearer eyJhbGciOi...
```

## Lo que ganas

El servidor no guarda nada. Con diez instancias, cualquiera comprueba la firma, sin una sesión compartida.

## Lo que cedes

Como nadie lo tiene apuntado, **no se puede anular** con facilidad. Un pase robado vale hasta que caduque. Por eso dura poco, entre 15 y 60 minutos, y se renueva con otro de vida más larga que sí se puede revocar.

Si tienes un solo servidor y una web clásica, una sesión con cookie es más simple y se cierra al momento.
