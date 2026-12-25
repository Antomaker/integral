Una **rama** es un nombre que apunta a un commit. Cuando haces commit, el nombre avanza. **HEAD** marca dónde estás tú.

```bash
git switch -c descuentos   # crea la rama aquí y te cambia a ella
# … commits …
git switch main            # vuelves a main; descuentos sigue donde la dejaste
git branch                 # lista las ramas, con * en la actual
```

Crear una rama no copia archivos: guarda un hash. Por eso lo normal es una rama por tarea, y main se queda estable mientras tanto.

## Git cuida tu trabajo

Si tienes cambios sin guardar que la otra rama pisaría, Git se niega:

```
error: Your local changes to the following files would be overwritten by checkout:
	Producto.java
```

Haz commit o apártalos (`git stash`) y vuelve a intentarlo.

Tampoco borra una rama con trabajo sin juntar:

```
git branch -d otra
error: the branch 'otra' is not fully merged
```

Con `-D` la borra igualmente, y sus commits se quedan sin nombre.

**Qué cedes:** cada rama abierta es trabajo que aún no está en main. Las ramas son baratas de crear, pero caras de mantener separadas mucho tiempo.
