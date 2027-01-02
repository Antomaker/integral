Cada trabajo recibe una llave temporal del repositorio, `GITHUB_TOKEN`. Caduca al terminar. La pregunta es cuánto abre.

```yaml
on:
  push:
    branches: [main]
permissions:
  contents: read
jobs:
  compilar:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
  publicar:
    needs: compilar
    runs-on: ubuntu-latest
    permissions:
      pages: write
      id-token: write
    steps:
      - run: echo publicar
```

Arriba, lo mínimo: leer. Solo `publicar` puede escribir, y solo en la página web.

**No se suman.** Al nombrar un permiso, los que no nombras quedan en nada. En la demo de este repositorio, la llave de `publicar` escribe la página pero **no abre el código**. No lo necesita.

## El título que ejecuta órdenes

Esto parece inocente:

```text
run: echo "Revisando ${{ github.event.pull_request.title }}"
```

GitHub pega el título **dentro de la orden** antes de ejecutarla. Alguien abre un pull request titulado:

```text
arreglo"; echo ENTRE; echo "
```

Lo ejecutamos y la terminal respondió `ENTRE`: la orden era suya. Es la misma trampa que la inyección SQL, y el mismo arreglo. El texto viaja como **dato**:

```yaml
on: pull_request
jobs:
  revisar:
    runs-on: ubuntu-latest
    steps:
      - run: echo "Revisando $TITULO"
        env:
          TITULO: ${{ github.event.pull_request.title }}
```

Ahora escribe el título tal cual, comillas incluidas. `actionlint` avisa del primer caso.

## El evento peligroso

`pull_request` ejecuta el código de un desconocido, pero sin secretos y con una llave de solo lectura.

`pull_request_target` da secretos y escritura, porque usa el flujo de **tu** rama. Si en él descargas y ejecutas el código del pull request, le has dado las llaves a quien lo mandó.

**Qué cedes:** escribir permisos uno a uno es más lento, y el primer intento suele fallar por uno que falta. Ese error es barato.
