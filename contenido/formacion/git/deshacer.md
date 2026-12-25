Mientras el cambio **no ha salido de tu equipo**, deshacerlo es fácil.

```bash
git restore Producto.java          # descarta lo que no has preparado
git restore --staged N.txt         # lo saca de la preparación; tus cambios siguen
git restore --source=HEAD~2 P.java # trae la versión de dos commits atrás
```

`HEAD~1` es el commit anterior a donde estás; `HEAD~2`, dos atrás.

**Cuidado:** lo que descarta `git restore` no va a ninguna papelera. Si dudas, apártalo antes con `git stash`.

## Corregir el último commit

```bash
git add Olvidado.java
git commit --amend -m "Añade Producto y su prueba"
```

No edita el commit: lo **sustituye** por otro, con otro hash. Si ya lo habías subido, los demás tienen el viejo; ahí se corrige con un commit nuevo.

## ¿Y git checkout?

Antes, `checkout` servía para cambiar de rama y también para descartar cambios. Era fácil equivocarse. `git switch` y `git restore` separan las dos cosas; `checkout` sigue existiendo.

**Qué cedes:** `restore` y `--amend` son rápidos porque reescriben sin dejar rastro. Esa misma falta de rastro es la que los hace peligrosos con trabajo ya compartido.
