Las instrucciones que tocan archivos (`RUN`, `COPY`, `ADD`) crean cada una una **capa**. Docker guarda las capas y las reutiliza: si una no ha cambiado, no la repite. Pero **cuando una cambia, se rehacen esa y todas las siguientes**.

Por eso importa el orden: lo que cambia poco, arriba; el código, abajo.

```dockerfile
COPY requirements.txt .
RUN pip install -r requirements.txt   # solo se repite si cambian las dependencias
COPY . .                              # tu código, que cambia cada día
```

Con `COPY . .` antes de instalar, cambiar una coma de tu código obliga a instalar todo otra vez.

## Borrar en otra capa no adelgaza

Las capas se suman y no se modifican. Medido con un archivo de 50 MB:

| Dockerfile | Lo que ocupa |
|---|---|
| `RUN crear` y después `RUN rm` | 52,4 MB: sigue en la capa de abajo |
| `RUN crear && rm` | 4 kB |

De ahí la costumbre de instalar y limpiar en el mismo `RUN`.

## Y borrar tampoco esconde

Lo mismo pasa con una contraseña: quitarla en una capa posterior la deja en la anterior. `docker history` enseña las instrucciones, y con ellas los valores de `ENV` y también los de `ARG` que use un `RUN`:

```text
RUN |1 CLAVE=supersecreta /bin/sh -c …
```

**Qué cedes:** juntar órdenes en un `RUN` ahorra espacio, pero pierdes caché: si cambia una, se repiten todas. Junta lo que se limpia junto, no todo.

**En la entrevista:** «Tu imagen tarda diez minutos en construirse con cada cambio. ¿Qué miras?» El orden: que las dependencias se copien e instalen antes que el código. Después, el `.dockerignore`.
