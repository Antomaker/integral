Lo que se despliega suele ser una **imagen** de Docker. La CI la construye, la prueba y la sube a un **registro**, el almacén de donde la baja el servidor.

```yaml
name: Imagen

on:
  push:
    branches: [main]

permissions:
  contents: read
  packages: write

jobs:
  imagen:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: docker/login-action@v4
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - uses: docker/build-push-action@v7
        with:
          context: .
          push: true
          tags: ghcr.io/mi-equipo/tienda:${{ github.sha }}
```

`ghcr.io` es el registro de GitHub: la llave del propio trabajo sirve, sin crear otra clave. (Este flujo es para leerlo: su forma está revisada con `actionlint`, pero aquí no se ha ejecutado.)

## El nombre dice de qué código sale

La etiqueta es el **commit**. Ante un error en producción miras qué imagen corre y sabes qué líneas son.

`latest` no responde a eso. Dos servidores con `latest` pueden tener código distinto, según qué día la bajaron. Y «vuelve a la anterior» no significa nada si todas se llaman igual.

## Una imagen, varios entornos

```text
construir → tienda:3f2a1c → pruebas → producción
```

La **misma** imagen avanza. No se construye otra para producción: se cambia la configuración que recibe al arrancar.

## Antes de subirla

1. Las pruebas pasan.
2. La imagen **arranca**: un `.jar` perfecto en una imagen sin el Java que necesita no sirve.
3. Se buscan fallos conocidos en sus bibliotecas.

**Qué cedes:** las imágenes ocupan, y con una por commit el registro crece. Decide cuántas guardas: al menos las que necesites para volver atrás.
