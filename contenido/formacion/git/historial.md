```bash
git log --oneline
# 5bd3dd7 Precio
# fb1b5e0 Añade Producto
git show 5bd3dd7          # autor, fecha, mensaje y cambios de ese commit
git log --oneline --graph # el historial dibujado, con ramas y fusiones
git blame Producto.java   # quién cambió por última vez cada línea
```

`git diff main descuentos` compara lo último de las dos ramas; `git log main..descuentos` lista los commits de descuentos que main no tiene.

## Lo que no se guarda

Un archivo `.gitignore` dice qué no proponer nunca:

```
*.class
.env
```

Solo afecta a archivos que Git **aún no sigue**. Un `.env` que ya entró en un commit sigue ahí aunque luego lo ignores:

```bash
git rm --cached .env      # deja de seguirlo, sin borrarlo del disco
git commit -m "Quita .env del repositorio"
git show HEAD~1:.env      # clave=123  ← sigue en el commit anterior
```

Un secreto que tocó el historial se da por comprometido: se cambia.

## El mensaje

Di qué hace el cambio: «Valida que el precio no sea negativo». El cómo ya está en el diff.

**Qué cedes:** el historial no olvida, y eso es justo lo que lo hace útil. Lo que subes por error no se arregla borrándolo después.
