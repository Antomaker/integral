Hay conflicto cuando las dos ramas cambiaron **las mismas líneas** de forma distinta. Tocar el mismo archivo en sitios distintos se junta solo.

```
git merge a
Auto-merging Producto.java
CONFLICT (content): Merge conflict in Producto.java
Automatic merge failed; fix conflicts and then commit the result.
```

El archivo queda así:

```
<<<<<<< HEAD
class Producto { long precio; }
=======
class Producto { int precio; }
>>>>>>> a
```

Arriba está **tu** versión (la de la rama en la que estás); abajo, la que traes. `git status --short` lo marca con `UU`.

## Resolver

1. Decide qué debe quedar: una de las dos o una mezcla. Git no sabe cuál es correcta.
2. Borra las marcas.
3. Compila y pasa las pruebas.
4. `git add Producto.java` y `git commit`.

Si prefieres no hacerlo ahora, `git merge --abort` deja todo como antes de fusionar.

**Qué cedes:** cuanto más tiempo viven separadas dos ramas, más conflictos acumulan. Traer main a tu rama a menudo es trabajo pequeño y frecuente a cambio de no tener uno grande al final.
