`git rebase main` estando en tu rama reaplica tus commits, uno a uno, encima de lo último de main. Son commits **nuevos**, con otros hashes.

```bash
git pull --rebase
# Successfully rebased and updated refs/heads/main.
git log --oneline
# 0ec2115 Luis: c
# 1e28e8e Ana: b
# 8bb476c a
```

El historial queda en línea, sin commit de fusión.

## Merge o rebase

- **merge** cuenta lo que pasó: trabajo en paralelo que se juntó.
- **rebase** lo cuenta como si hubiera ido en fila.

## La regla de oro

**No rebases commits que otros ya tienen.** Ellos conservan los viejos, tú subes los nuevos y la historia se duplica.

## Limpiar antes de compartir

```bash
git rebase -i HEAD~3
```

Abre una lista con los tres últimos commits y una orden delante de cada uno: `pick`, `reword` (cambiar el mensaje), `squash` (unir con el anterior)… Sirve para que «arreglo» y «otro arreglo» lleguen como un solo commit.

Si el rebase se para con un conflicto: resuelves, `git add` y `git rebase --continue`, o `git rebase --abort` para dejarlo como estaba.

**Qué cedes:** ganas un historial fácil de leer y pierdes la verdad de que se trabajó en paralelo. Y como reescribe, solo es seguro en lo que aún no has compartido.
