Una cruz roja que se puede ignorar se ignora. Las **reglas** de la rama hacen que el rojo pare el cambio.

## Las de este repositorio

- A `main` solo se llega por pull request.
- Los dos trabajos de pruebas tienen que estar en verde.
- Nadie puede borrar `main` ni reescribir su historial.
- Las conversaciones de la revisión se cierran antes de unir.

Se ponen en GitHub, en los ajustes del repositorio. No están en el código.

## La regla busca un nombre

GitHub no sabe qué es «pasar las pruebas». Espera un resultado con un **nombre exacto**, el del trabajo. Si lo cambias de «Web» a «Frontend», la regla sigue esperando a «Web», que ya no llega. El pull request se queda bloqueado.

## La trampa de los filtros

Parece buena idea no probar nada si solo cambia la documentación:

```yaml
on:
  pull_request:
    paths-ignore: ['docs/**']
jobs:
  web:
    runs-on: ubuntu-latest
    steps:
      - run: echo probar
```

Si ese resultado es obligatorio, el pull request de documentación **no se puede unir**: el flujo no arranca y su resultado queda pendiente para siempre.

Un **trabajo** saltado con `if` sí cuenta como bueno. Así que el flujo arranca siempre y quien decide es el trabajo.

## Se prueba la mezcla

En un pull request, GitHub no prueba tu rama: prueba el resultado de **unirla** con `main`. Por eso puede fallar algo que en tu rama pasa.

Pero es la mezcla de ese momento. Si `main` avanza después, dos cambios verdes pueden romperse juntos. Se puede exigir que la rama esté al día antes de unir.

**Qué cedes:** exigir la rama al día obliga a repetir las pruebas cada vez que entra otro cambio. En un equipo grande se forma cola.
