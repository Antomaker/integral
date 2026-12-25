Estás en main y quieres traer lo de descuentos:

```bash
git switch main
git merge descuentos
```

Hay dos casos.

## main no se movió: fast-forward

```
Updating 5bd3dd7..18e905e
Fast-forward
```

Git solo adelanta el nombre main hasta descuentos. No hay commit nuevo.

## Las dos avanzaron: commit de fusión

Git busca la **base común** (el último commit que comparten), compara cada punta con ella y crea un commit con dos padres:

```
Merge made by the 'ort' strategy.

*   2472c10 Merge branch 'rebajas'
|\
| * 0ad77e5 rebajas
* | 4038c3a iva
|/
```

`git merge --no-ff` crea ese commit aunque bastara con adelantar, para que el historial muestre dónde estuvo la rama.

## Que no tenga conflictos no significa que funcione

Git junta texto, no comprueba que compile. Antes de fusionar en main, pasa las pruebas en la rama.

**Qué cedes:** el merge cuenta la historia tal como pasó, con sus líneas paralelas, y eso la hace más difícil de leer. Si las ramas viven poco, hay menos que juntar.
