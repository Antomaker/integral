`uses: alguien/accion@v1` ejecuta código de otra persona en tu máquina, con tus permisos. Es una dependencia, aunque no salga en `package.json`.

## Una etiqueta se puede mover

`v7` es un nombre. Su dueño puede apuntarlo a otro código mañana, y tu flujo lo ejecutará sin que cambies nada.

Así se usa de buena fe: cuando sale la 7.0.1, mueven `v7` y recibes el arreglo. Quien robe la cuenta puede hacer lo mismo.

Un **commit** no se mueve:

```yaml
on: push
jobs:
  web:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
```

El comentario dice qué versión es. El número es lo que se ejecuta.

## Qué hacer con cada una

- **De GitHub** (`actions/…`): muchos equipos aceptan la etiqueta. Este repositorio lo hace.
- **De terceros**: el commit completo.
- **Dos líneas de terminal**: escríbelas y no dependas de nadie.

## Fijo no es abandonado

Una versión fija no recibe arreglos de seguridad sola. Un robot, como **Dependabot**, propone la subida en un pull request, y tu CI la prueba como cualquier otro cambio:

```yaml
version: 2
updates:
  - package-ecosystem: github-actions
    directory: /
    schedule:
      interval: monthly
  - package-ecosystem: npm
    directory: /web
    schedule:
      interval: monthly
    groups:
      compatibles:
        update-types: [minor, patch]
```

Va en `.github/dependabot.yml`. `groups` junta las subidas pequeñas en una sola propuesta. Las de versión **mayor** llegan aparte, porque pueden romper algo.

Aquí lo hicieron: una subida mayor no pudo ni instalarse. La CI la paró en 13 segundos y `main` siguió bien.

**Qué cedes:** pull request que revisar cada mes. Si nadie los mira, tienes la versión fija **y** vieja.
