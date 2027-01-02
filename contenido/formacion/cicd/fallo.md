Sale una cruz roja. Leer el registro con orden ahorra la tarde.

## Quién decide que falla

Cada programa termina con un **código de salida**: 0 es «bien»; cualquier otro, «mal». GitHub no entiende tus pruebas: solo mira ese número.

Si un paso falla, los siguientes se saltan. Los otros trabajos siguen.

## Un fallo real

Un robot propuso subir una biblioteca de este repositorio. El trabajo de la web cayó en **13 segundos**:

```text
npm error ERESOLVE could not resolve
npm error Found: @stryker-mutator/core@10.2.0
npm error peer @stryker-mutator/core@"9.6.1" from @stryker-mutator/vitest-runner@9.6.1
##[error]Process completed with exit code 1.
```

Se lee así:

1. **Qué paso.** `npm ci`, no las pruebas: el código no llegó a ejecutarse.
2. **El primer error**, no el último. «exit code 1» no explica nada; está al final de cualquier fallo.
3. **Qué pide.** Una pieza subió a la versión 10 y su compañera exige la 9.

El trabajo del servidor pasó: no dependía de ese. Y `main` no se enteró.

## Repetirlo en tu equipo

Ejecuta **la misma orden** que el paso. Si en tu equipo pasa, busca la diferencia: versión de Node o Java, mayúsculas en un nombre de archivo (Linux las distingue) o un archivo que no subiste.

## El fallo que no se ve

```bash
npm test | tee salida.txt
```

En una tubería cuenta el último programa. `tee` termina bien, así que el paso sale **verde** con pruebas rotas. Lo ejecutamos con `bash -e`, que es como corre GitHub un `run` en Linux si no dices nada, y salió 0.

```yaml
on: push
jobs:
  probar:
    runs-on: ubuntu-latest
    steps:
      - shell: bash
        run: npm test | tee salida.txt
```

Con `shell: bash` escrito, GitHub añade `pipefail` y el fallo cuenta.

**Qué cedes:** «Volver a ejecutar» es un clic y a veces sale verde. Si lo usas sin leer, el fallo vuelve otro día, con más prisa.
