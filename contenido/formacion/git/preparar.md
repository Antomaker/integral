Un cambio pasa por tres sitios:

1. **Carpeta de trabajo**: donde editas.
2. **Área de preparación** (*staging*): lo que entrará en el próximo commit.
3. **Repositorio**: los commits guardados.

```bash
git status --short     # ?? Producto.java   (nuevo, sin seguir)
git add Producto.java
git status --short     # A  Producto.java   (preparado)
git commit -m "Añade Producto"
```

`git status --short` tiene dos columnas: la primera es la preparación y la segunda, la carpeta. ` M` es «modificado, sin preparar»; `M ` es «preparado».

## add es una foto del momento

Si cambias un archivo, haces `git add` y lo vuelves a cambiar, el commit lleva la versión del `add`. El segundo cambio sigue esperando. Lo comprobamos: tras el commit, `git status` aún enseña el archivo modificado.

## Ver qué cambió

```bash
git diff            # lo que aún no has preparado
git diff --staged   # lo que va a entrar en el commit
```

`git commit -am "…"` prepara y guarda de una vez, pero solo los archivos que Git ya sigue: uno nuevo necesita su `git add`.

**Qué cedes:** preparar es un paso más que «guardar todo». A cambio, si arreglaste dos cosas, puedes guardarlas en dos commits con su propio porqué.
