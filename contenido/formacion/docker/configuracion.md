La misma imagen va a tu equipo, a pruebas y a producción. **Lo que cambia es la configuración**, y entra al arrancar.

## Dos archivos que se confunden

- **`.env`**, junto al `compose.yaml`, rellena los `${…}` **de ese archivo**. Sus variables no llegan solas al contenedor.
- **`env_file`** mete variables **dentro del contenedor** de ese servicio.

```yaml
services:
  api:
    env_file: [api.env]
    environment:
      NIVEL: ${NIVEL:-info}
    # ${CLAVE:?falta CLAVE} no deja arrancar si no está
```

Si la misma variable está en `environment` y en `env_file`, gana **`environment`**. Y para rellenar un `${…}`, lo que tengas en la terminal gana al `.env`. Cuando dudes, `docker compose config` enseña el resultado final.

Cambiar una variable y hacer `docker compose restart` **no sirve**: reinicia el mismo contenedor con lo de antes. Hace falta `docker compose up -d`, que lo recrea.

## Secretos

- Nunca en el Dockerfile: ni `ENV` ni `ARG`. Quedan en `docker history`.
- `.env` va en `.gitignore`. Se versiona un `.env.example` sin valores. Si ignoras `.env.*`, añade `!.env.example`, o la plantilla tampoco se sube.
- Si una clave llegó a git, **cámbiala**. Borrar el archivo no la quita del historial.
- Para usar una clave solo al construir: `RUN --mount=type=secret,id=clave …`. No deja rastro en la imagen.

**Qué cedes:** las variables de entorno son cómodas, pero cualquiera con acceso a Docker las lee con `docker inspect`. En producción, un gestor de secretos.

**En la entrevista:** «¿Cómo pasas la contraseña de la base a un contenedor?» Al arrancar, nunca en la imagen: `.env` fuera de git en desarrollo y un gestor de secretos en producción.
