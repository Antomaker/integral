Las pruebas pasaron. Ahora hay que llevar **eso mismo** a producción, no algo parecido.

## Se compila una vez

Si compilas para probar y vuelves a compilar para publicar, publicas algo que nadie probó: entre medias pudo cambiar una dependencia. El resultado se guarda como **artefacto** y es lo que viaja.

```yaml
on:
  push:
    branches: [main]
jobs:
  compilar:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - run: ./mvnw -q -B verify
      - uses: actions/upload-artifact@v7
        with:
          name: tienda
          path: target/tienda.jar
  publicar:
    needs: compilar
    runs-on: ubuntu-latest
    environment: produccion
    steps:
      - uses: actions/download-artifact@v8
        with:
          name: tienda
      - run: echo "publicar tienda.jar"
```

Cada trabajo es otra máquina: uno sube el archivo y el otro lo descarga.

## Lo que cambia va fuera

El mismo `.jar` sirve para pruebas y producción. La dirección de la base y las claves entran como variables **al arrancar**. Un `.jar` por entorno son dos programas distintos.

## Un entorno con portero

`environment: produccion` une el trabajo a un entorno de GitHub. Allí se decide:

- quién tiene que **aprobar** antes de que empiece;
- desde qué ramas se puede publicar;
- qué secretos existen solo ahí.

Con aprobación es **entrega** continua. Sin ella, **despliegue** continuo.

## El de este repositorio

La demo usa este esquema: un trabajo compila y sube la web (22 s) y otro la publica (8 s). El primero no tiene permiso para publicar; el segundo no ejecuta código del repositorio.

**Qué cedes:** una aprobación que siempre se concede no protege, solo retrasa. Ponla donde alguien vaya a mirar algo concreto.
