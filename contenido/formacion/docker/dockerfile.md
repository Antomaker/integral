Un **Dockerfile** es la receta de la imagen, en un archivo de texto que va en git con el código.

```dockerfile
FROM python:3.13-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 8000
CMD ["python", "app.py"]
```

`RUN` se ejecuta **al construir** la imagen. `CMD` se ejecuta **al arrancar** el contenedor. Confundirlos es el error más común.

## CMD y ENTRYPOINT

`CMD` es lo que se hace por defecto, y lo que escribas tras la imagen lo sustituye. `ENTRYPOINT` es fijo, y eso mismo se le añade como argumentos.

```dockerfile
ENTRYPOINT ["echo", "fijo"]
CMD ["por-defecto"]
```

```text
docker run ejemplo          →  fijo por-defecto
docker run ejemplo otro     →  fijo otro
```

## Con corchetes

Escribe `CMD ["python", "app.py"]`, no `CMD python app.py`. Sin corchetes, Docker lo mete en `/bin/sh -c`, y puede ser la shell quien reciba el aviso de parada en vez de tu aplicación. Docker lo advierte al construir (`JSONArgsRecommended`).

## El contexto

El punto final de `docker build -t tienda:1.0 .` es la carpeta que Docker puede ver. `COPY` no alcanza nada de fuera. Con un `.dockerignore` dejas fuera `node_modules`, `.git` y `.env`: con `COPY . .`, lo que no excluyas acaba dentro de la imagen.

**Qué cedes:** `COPY` y no `ADD` por costumbre. `ADD` además descomprime y descarga; si no lo necesitas, es una sorpresa esperando.

**En la entrevista:** «¿Diferencia entre CMD y ENTRYPOINT?» «ENTRYPOINT es qué se ejecuta; CMD, los argumentos por defecto. Lo que paso a `docker run` cambia CMD, no ENTRYPOINT».
