Hay copias que no guardas tú: las del navegador de cada cliente y las de la CDN. No puedes borrarlas, pero sí decirles qué hacer. Se lo dices en la respuesta:

```http
HTTP/1.1 200 OK
Cache-Control: max-age=60
ETag: "v7"
```

`max-age=60`: esta respuesta vale 60 segundos. Durante ese tiempo el navegador ni pregunta.

| Cabecera | Significa |
|---|---|
| `Cache-Control: max-age=60` | guárdala 60 segundos |
| `Cache-Control: private` | solo el navegador del cliente; **ninguna CDN** |
| `Cache-Control: no-store` | no la guarde nadie |

Cuidado con `no-cache`: no significa «no guardar». Significa «guárdala, pero pregunta antes de usarla».

## Preguntar si ha cambiado

El `ETag` es como la versión de lo que mandaste. Cuando la copia caduca, el navegador pregunta con ella:

```http
GET /productos/1
If-None-Match: "v7"
```

Si sigue igual, contestas `304 Not Modified`, **sin cuerpo**. El viaje se hace, pero no se vuelve a mandar nada.

## El error caro

`GET /mi-cuenta` con `max-age=300` y sin `private`, detrás de una CDN. El primero que entra deja **su** cuenta guardada, y durante cinco minutos la ve cualquiera que pida lo mismo.

Todo lo que dependa de quién pregunta lleva `private` o `no-store`.

## Lo que cedes

Una vez enviada, una copia con `max-age` de un día no se puede retirar: si la foto estaba mal, seguirá mal hasta mañana en ese navegador. Por eso los archivos que duran mucho llevan la versión en el nombre, como `logo.8f3a.png`: cambiar la foto es cambiar la dirección.
