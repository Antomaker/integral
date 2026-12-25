## Apartar: stash

Te piden un arreglo urgente y estás a medias:

```bash
git stash push -m "a medias"   # aparta los cambios; la carpeta queda limpia
git stash list                 # stash@{0}: On main: a medias
# … arreglas, commit …
git stash pop                  # los recupera y los quita de la lista
```

Los archivos nuevos que Git no sigue **no** se apartan, salvo con `git stash -u`. Lo comprobamos: tras `git stash`, el archivo nuevo seguía como `??`.

## Rescatar: reflog

Hiciste `git reset --hard` y te arrepientes. El commit ya no está en ninguna rama, pero Git recuerda dónde ha estado HEAD:

```
git reflog -3
84b22dd HEAD@{0}: reset: moving to HEAD~1
5b4b24d HEAD@{1}: commit: T
```

`git reset --hard 5b4b24d` lo devuelve. El reflog es solo tuyo, no viaja con push y sus entradas caducan (unos 90 días). Lo que nunca llegó a un commit no aparece.

## Marcar: etiquetas

```bash
git tag -a v1 -m "Primera versión"
git push origin v1     # push no sube etiquetas si no se lo pides
```

Una etiqueta es un nombre fijo: no avanza como una rama. La anotada (`-a`) guarda autor, fecha y mensaje.

**Qué cedes:** stash y reflog dan red de seguridad, pero solo en tu equipo y por un tiempo. Lo que importa de verdad va en un commit, y lo publicado, con su etiqueta.
