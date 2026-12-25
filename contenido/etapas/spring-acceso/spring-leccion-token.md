Ana manda su correo y su contraseña **una vez**, a `POST /login`. El servidor comprueba el hash y le devuelve un **token**. Desde ahí, lo manda en cada petición:

```http
GET /mis-pedidos
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOjd9.k3J…
```

`Bearer` es «portador»: se atiende a quien lo lleve, sin más preguntas.

{{paso 2}}

## Dos formas de hacerlo

| | Sesión | Token firmado |
|---|---|---|
| Qué lleva el cliente | un número sin sentido | sus datos, con una firma |
| Dónde están los datos | en el servidor | en el propio token |
| En cada petición | hay que buscarlos | basta con comprobar la firma |
| Echar a alguien ya | se borra la sesión | **no se puede** sin ayuda |

La última fila es el precio de la de arriba. Volverás a ella.

## Por dentro

Un **JWT** son tres partes separadas por puntos:

```
cabecera . datos . firma
```

Las dos primeras son JSON escrito en **Base64**, una forma de poner cualquier cosa en letras que caben en una cabecera:

```json
{ "sub": 7, "rol": "CLIENTE", "exp": 1796990400 }
```

`sub` es de quién es. `exp`, cuándo caduca, en segundos desde 1970.

## Base64 no esconde nada

No es un cifrado. Cualquiera que tenga el token lo lee en un segundo. No metas nada que no pondrías en una postal: ni contraseñas, ni el número de la tarjeta.

## Lo que cedes

Los datos viajan en cada petición y son una **foto** del momento en que entró. Si a Ana le quitas un rol, su token seguirá diciendo que lo tiene.
