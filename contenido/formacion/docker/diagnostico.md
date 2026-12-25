Cuando un contenedor falla, el orden ahorra tiempo: **estado, registros, configuración, y al final entrar**.

```bash
docker ps -a                    # ¿existe? ¿con qué código salió?
docker logs --tail 50 web       # ¿qué dijo antes de morir?
docker inspect web              # ¿cómo está configurado?
docker exec -it web sh          # solo si sigue en marcha
docker stats --no-stream        # ¿cuánto gasta?
```

`logs` también funciona con un contenedor detenido. Enseña lo que el proceso escribió en la salida estándar: si tu aplicación escribe en un archivo, aquí no aparece.

## El código de salida es una pista

| Código | Qué suele decir |
|---|---|
| 0 | Terminó bien |
| 1 u otro bajo | Lo devolvió la aplicación |
| 126 | El archivo existe, pero no se puede ejecutar |
| 127 | La orden no existe en la imagen |
| 137 | Lo mataron con SIGKILL |
| 143 | Terminó al recibir SIGTERM |

Un **137** tiene dos causas habituales: se quedó sin memoria, o no atendió a `docker stop`. Se distinguen así:

```bash
docker inspect -f '{{.State.OOMKilled}}' web    # true: fue la memoria
```

**Qué cedes:** las imágenes pequeñas no traen herramientas. En `python:3.13-slim` no hay `curl`: para probar una conexión desde dentro usa el propio lenguaje.

**En la entrevista:** «Un contenedor sale con 137. ¿Qué haces?» Di qué significa (SIGKILL), comprueba `OOMKilled` y, según salga, mira el límite de memoria o cómo atiende SIGTERM la aplicación.
