Los archivos que escribe un contenedor desaparecen al eliminarlo. Lo que deba durar va en un **volumen**, que vive aparte.

```bash
docker run -d -v datos:/var/lib/postgresql/data postgres:16
```

Borras el contenedor, creas otro con el mismo volumen y los datos siguen ahí.

## Dos formas de montar

| | Volumen con nombre | Carpeta del equipo (*bind mount*) |
|---|---|---|
| Se escribe | `datos:/ruta` | `./html:/ruta` |
| Quién lo gestiona | Docker | Tú |
| Va bien para | Bases de datos | Ver tus cambios al programar |

La diferencia es el principio: si empieza por `./` o `/`, es una carpeta tuya; si es un nombre, un volumen.

Hay otra que sorprende. Un volumen con nombre **vacío** se llena con lo que la imagen tenía en esa ruta. Una carpeta tuya vacía, en cambio, **lo tapa**: el contenedor ve la ruta vacía.

## Borrar

- `docker rm` no toca los volúmenes con nombre.
- `docker compose down` tampoco. **`docker compose down -v` sí los borra**, con los datos.
- `docker volume prune` quita solo los que no tienen nombre; con `-a`, también los que tienen nombre y nadie usa.

Añade `:ro` cuando el contenedor solo tenga que leer.

**Qué cedes:** un volumen no es una copia de seguridad. Vive en una sola máquina, y un `down -v` por costumbre se lo lleva.

**En la entrevista:** «¿Dónde guardas los datos de PostgreSQL en Docker?» En un volumen con nombre montado en su carpeta de datos, y con copias aparte. Si añades por qué no dentro del contenedor, has contestado también a la siguiente.
