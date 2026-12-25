Dentro de una misma red de Docker, los contenedores se encuentran **por su nombre**.

```bash
docker network create tienda
docker run -d --name bd --network tienda -e POSTGRES_PASSWORD=x postgres:16
docker run -d --name api --network tienda api:1.0     # se conecta a bd:5432
```

Eso vale en las redes que creas tú, y en la que Compose crea por ti. En la red por defecto, la de `docker run` a secas, los nombres **no** se resuelven.

## Los tres errores de siempre

1. **`localhost`**. Dentro de un contenedor, `localhost` es ese contenedor. La API no llega a la base con `localhost:5432`, sino con `bd:5432`.
2. **El puerto de fuera.** Entre contenedores se usa el puerto **interno**. Con `-p 8081:8000`, los demás van a `web:8000`.
3. **La IP a mano.** Cambia al recrear el contenedor. El nombre, no.

Para llegar desde un contenedor a algo que corre en tu equipo, Docker Desktop ofrece `host.docker.internal`.

## Separar

```yaml
services:
  web: { networks: [frente] }
  api: { networks: [frente, fondo] }
  bd:  { networks: [fondo] }
networks: { frente: , fondo: }
```

`web` no puede llegar a `bd`: ni siquiera le resuelve el nombre. Solo `api` está en las dos. Si alguien entra por la web, la base no queda a un paso.

**Qué cedes:** más redes, más que explicar. En una aplicación pequeña, la red que crea Compose basta.

**En la entrevista:** «Tu API no conecta con la base en Docker. ¿Cómo lo investigas?» En orden: ¿están los dos en marcha?, ¿comparten red?, ¿resuelve el nombre (`getent hosts bd`)?, ¿está abierto el puerto?, ¿qué dicen los registros?
