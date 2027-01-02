Si la CI tarda 20 minutos, nadie la espera. Hay tres palancas.

## 1. Trabajos a la vez

Los trabajos van en paralelo si no dices lo contrario. En este repositorio, la web tarda 178 s y el servidor 148 s. Esperas **178**, no 326: manda el más lento.

Acortar el trabajo corto no sirve de nada. Mira primero cuál es el largo.

```yaml
on: push
jobs:
  web:
    runs-on: ubuntu-latest
    steps:
      - run: echo probar la web
  taller:
    runs-on: ubuntu-latest
    steps:
      - run: echo probar el servidor
  publicar:
    needs: [web, taller]
    runs-on: ubuntu-latest
    steps:
      - run: echo publicar
```

`needs` pone orden: `publicar` espera a los dos, y si uno falla no arranca.

## 2. Una matriz

El mismo trabajo con varias versiones:

```yaml
on: push
jobs:
  probar:
    strategy:
      fail-fast: false
      matrix:
        java: ['21', '25']
        sistema: [ubuntu-latest, windows-latest]
    runs-on: ${{ matrix.sistema }}
    steps:
      - run: echo "Java ${{ matrix.java }}"
```

Son 2 × 2 = **4** trabajos. Si uno falla, GitHub cancela los demás; con `fail-fast: false` siguen, y sabes si falla en todos o solo en Windows.

## 3. Cancelar lo que ya no importa

Subes un arreglo a los dos minutos del anterior. Las pruebas del viejo sobran:

```yaml
on: [push, pull_request]
concurrency:
  group: calidad-${{ github.ref }}
  cancel-in-progress: true
jobs:
  web:
    runs-on: ubuntu-latest
    steps:
      - run: echo probar
```

Una por rama: la nueva cancela a la anterior. Aquí pasó de verdad: una ejecución se cortó a los 158 segundos.

**Al publicar, al revés:** `cancel-in-progress: false`. Cortar una publicación a medias es peor que esperar.

**Qué cedes:** cada trabajo prepara su máquina desde cero. Partir una prueba de 30 segundos en cinco trabajos gasta más preparando que probando.
