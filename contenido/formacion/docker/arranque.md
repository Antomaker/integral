**Contenedor en marcha no es servicio listo.** PostgreSQL tarda unos segundos en aceptar conexiones, y la API puede llegar antes.

```yaml
depends_on: [bd]      # solo ordena el arranque
```

Con esto, al levantar los dos por primera vez, el que se conecta falló aquí con `Connection refused` y salió con código 1. La base seguía preparándose.

## Esperar a que esté sana

```yaml
services:
  api:
    build: .
    depends_on:
      bd: { condition: service_healthy }
  bd:
    image: postgres:16
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 3s
      retries: 5
```

Un **healthcheck** es una orden que Docker repite dentro del contenedor. Si sale con 0, está sano; si falla varias veces seguidas, `unhealthy`. Ahora Compose espera a que `bd` responda, y la conexión funciona a la primera.

Dos avisos:

- La orden corre **dentro** de la imagen. Si no tiene `curl`, un healthcheck con `curl` falla siempre.
- `unhealthy` es una señal. Compose no reinicia el contenedor por eso.

## Que se levante solo

`restart: unless-stopped` lo vuelve a arrancar si su proceso muere. `on-failure:3` lo intenta tres veces y para.

**Qué cedes:** esperar solo arregla el **arranque**. Si la base cae a media tarde, nadie avisa a la API. La aplicación tiene que saber reintentar.

**En la entrevista:** «¿Para qué sirve `depends_on`?» «Ordena el arranque, pero no espera a que el servicio esté listo. Para eso añado un healthcheck y `condition: service_healthy`, y aun así la aplicación reintenta».
