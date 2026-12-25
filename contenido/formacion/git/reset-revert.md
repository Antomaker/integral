Dos formas de deshacer commits, con resultados muy distintos.

## revert: deshacer con otro commit

```bash
git revert HEAD
# [main 84b22dd] Revert "Cambio malo"
```

El commit malo sigue en el historial, y detrás llega uno que lo anula. Nadie pierde nada: es **la** forma de deshacer algo que ya está en el servidor.

## reset: mover la rama hacia atrás

```bash
git reset --soft HEAD~1   # quita el commit; sus cambios quedan preparados
git reset HEAD~1          # (--mixed) quita el commit; cambios en la carpeta
git reset --hard HEAD~1   # quita el commit y descarta sus cambios
```

Lo comprobamos con un archivo `T.txt`: con `--soft` queda como `A `, con `--mixed` como `??` y con `--hard` desaparece de la carpeta.

`reset --hard` sin más (sin `HEAD~1`) descarta también todo lo que no habías guardado, y eso no se recupera.

## Cuál usar

- ¿Está solo en tu equipo? `reset`, para rehacerlo bien.
- ¿Ya lo tienen otros? `revert`.

**Qué cedes:** revert deja el error y su arreglo a la vista, con más commits; reset deja un historial limpio, pero reescribe, y eso rompe las copias de los demás.
