Un **remoto** es otra copia del repositorio. Al clonar, Git la llama `origin`.

```bash
git clone https://…/tienda.git   # historial entero y origin configurado
git push -u origin main          # sube main y la liga a origin/main
git branch -vv                   # * main be253e9 [origin/main] …
```

## Traer

```bash
git fetch                # descarga a origin/main; tu main no se toca
git status -sb           # ## main...origin/main [behind 1]
git pull                 # fetch + juntar con tu rama
```

`behind 1`: el servidor tiene un commit que tú no. `ahead` es lo contrario.

## Cuando el servidor va por delante

Luis intenta subir, pero Ana subió antes:

```
 ! [rejected]        main -> main (fetch first)
hint: Updates were rejected because the remote contains work that you do not
hint: have locally.
```

Trae lo de Ana (`git pull --rebase`) y vuelve a subir. En nuestra prueba, el segundo push entró.

## La salida que no es salida

`git push --force` sustituye la historia del servidor por la tuya y **borra lo que otros subieron**. Si alguna vez hace falta en tu propia rama, `--force-with-lease` se niega cuando el servidor tiene algo que no has visto.

**Qué cedes:** con un servidor central, todos dependen de él para encontrarse, y cada push espera a que tengas lo último. A cambio, hay un sitio donde está la verdad del equipo.
