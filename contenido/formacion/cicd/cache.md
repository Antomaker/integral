Cada trabajo empieza en una máquina vacía y vuelve a descargar las bibliotecas. Una **caché** las guarda de una vez para otra.

```yaml
on: push
jobs:
  web:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
```

## La clave decide

Cada caché tiene una **clave**. Aquí incluye un resumen de `package-lock.json`. Mismo archivo, misma clave: se reutiliza. Cambia una biblioteca, cambia la clave: se descarga todo y se guarda una nueva.

Una caché guardada no se modifica. Y si pasan 7 días sin usarse, GitHub la borra.

## ¿Ahorra? Mídelo

En este repositorio, una ejecución de cada:

| | Sin caché | Con caché |
|---|---|---|
| Preparar Node | 0 s | 4 s |
| `npm ci` | 7 s | 6 s |

**No ahorró nada.** Traer 85 MB de caché costó lo mismo que descargarlos. Es una sola medida, pero avisa: la caché también se descarga. Compensa cuando evita **trabajo**, como compilar, y no solo una descarga rápida.

## `npm ci`, no `npm install`

`npm ci` instala **exactamente** lo que dice `package-lock.json`. Si ese archivo y `package.json` no cuadran, falla:

```text
npm error `npm ci` can only install packages when your package.json and package-lock.json
npm error or npm-shrinkwrap.json are in sync.
```

`npm install` lo arreglaría en silencio, y probarías algo distinto de lo que está en el repositorio.

## Caché no es artefacto

La caché es prescindible: si falta, el flujo tarda más y funciona igual. Lo que **produces** (un `.jar`, un informe) es un **artefacto**.

**Qué cedes:** otra cosa que puede estar vieja. Si un fallo solo aparece con caché, bórrala y repite antes de buscar más.
