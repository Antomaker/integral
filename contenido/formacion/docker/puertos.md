Un contenedor tiene su propia red. Para entrar desde tu equipo hay que **publicar** un puerto:

```bash
docker run -d -p 8080:80 nginx
#             ↑ tu equipo : contenedor
```

La web se abre en `localhost:8080`. El orden es siempre fuera, dentro.

## EXPOSE no publica

`EXPOSE 8000` en un Dockerfile es una nota: «esta aplicación escucha aquí». Quien abre el puerto es `-p`, o `ports` en Compose.

## Si no responde

| Síntoma | Causa probable |
|---|---|
| `port is already allocated` | Otro contenedor usa ese puerto de tu equipo. Cambia el de la izquierda: `-p 8081:80` |
| Publicado, pero no contesta | La aplicación escucha en `127.0.0.1` **dentro** del contenedor. Tiene que escuchar en `0.0.0.0` |
| `docker port web` no enseña nada | No está publicado |

El segundo despista mucho: el registro dice «escuchando en 8000» y desde fuera no entra nadie. Para el contenedor, `127.0.0.1` es él mismo.

## Publica lo justo

`-p 5432:5432` escucha en **todas** las direcciones de tu máquina. Si la base solo la usa la API, no la publiques: entre contenedores no hace falta. Y si la quieres abrir desde tu equipo, `-p 127.0.0.1:5432:5432`.

**Qué cedes:** cada puerto publicado es una puerta. Es cómodo tener la base a mano mientras programas; en un servidor, es algo más que defender.

**En la entrevista:** «¿Diferencia entre EXPOSE y -p?» «EXPOSE documenta. `-p` publica: conecta un puerto del equipo con uno del contenedor».
