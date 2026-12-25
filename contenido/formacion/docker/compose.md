Una aplicación son varios contenedores: web, API, base de datos. **Compose** los describe en un archivo y los levanta con una orden.

```yaml
services:
  api:
    build: .
    ports: ["8080:8080"]
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://bd:5432/tienda
  bd:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: ${CLAVE_BD}
    volumes: ["datos:/var/lib/postgresql/data"]
volumes:
  datos:
```

`build` construye tu imagen; `image` usa una ya hecha. Fíjate en la dirección de la base: **`bd`, el nombre del servicio**. Compose crea una red para el proyecto y ahí cada servicio se encuentra por su nombre.

## Las órdenes de cada día

```bash
docker compose up -d --build   # levanta, reconstruyendo tus imágenes
docker compose ps -a           # estado de todos, también los que cayeron
docker compose logs -f api     # sigue los registros de uno
docker compose exec bd psql -U postgres
docker compose down            # quita contenedores y red; conserva los datos
```

Sin `--build`, si la imagen ya existe, Compose no la reconstruye aunque hayas cambiado el código. Es la causa de muchos «pero si lo he cambiado».

Un contenedor, una tarea. Meter la web y la base en el mismo te impide actualizarlas, reiniciarlas o medirlas por separado.

**Qué cedes:** Compose trabaja en **una sola máquina**. No reparte carga entre varias ni mueve servicios si esa cae. Para eso está Kubernetes, que trae bastante más que aprender y mantener.

**En la entrevista:** «¿Cuándo pasarías de Compose a Kubernetes?» Cuando necesites varias máquinas, que el sistema se recupere solo o desplegar sin cortes a cierta escala. Antes, Compose es más barato de mantener.
