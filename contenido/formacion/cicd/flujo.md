En GitHub Actions, un **flujo** es un archivo YAML dentro de `.github/workflows/`. Este es completo:

```yaml
name: Calidad

on:
  push:
    branches: [main]
  pull_request:

jobs:
  web:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
```

## De fuera adentro

- **Evento** (`on`): qué lo pone en marcha. Aquí, subir a `main` o abrir y actualizar un pull request.
- **Trabajo** (`jobs`): una máquina nueva. Varios trabajos van a la vez.
- **Paso** (`steps`): una orden. Van en orden y comparten los archivos de esa máquina.

`run` ejecuta una orden de terminal. `uses` ejecuta una **acción**: un paso ya hecho por otros.

## Dos sorpresas

**La máquina no trae tu código.** Lo descarga `actions/checkout`. Sin él, `npm ci` no encuentra nada.

**Un trabajo no ve los archivos de otro.** Son máquinas distintas. Para pasarlos se sube un artefacto.

## Cuidado con YAML

```yaml
on: push
jobs:
  probar:
    strategy:
      matrix:
        python: ['3.9', '3.10']
    runs-on: ubuntu-latest
    steps:
      - run: echo "Python ${{ matrix.python }}"
```

Sin comillas, `3.10` es un número y se lee **3.1**. Las versiones, entre comillas.

La sangría también manda: un espacio de más cambia a quién pertenece una línea. La herramienta `actionlint` encuentra estos fallos antes de subir.

**Qué cedes:** el archivo solo se prueba de verdad subiéndolo. Por eso conviene que llame a **una orden tuya** (`npm test`), que sí puedes ejecutar en tu equipo.
