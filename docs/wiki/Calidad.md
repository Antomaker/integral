# Calidad

**Español** · [English](Quality.md)

Un solo comando pasa todos los controles y se detiene en el primero que falla:

```bash
npm run calidad
```

GitHub Actions ejecuta lo mismo en dos trabajos paralelos, `calidad.mjs web` y `calidad.mjs taller`. La rama `main` está protegida: solo cambia con un pull request que tenga los dos en verde.

| Control | Web | Taller | Falla si |
|---|---|---|---|
| Tipos | `tsc` estricto | `-Xlint:all -Werror` | hay un error o un aviso |
| Complejidad | ESLint | PMD | una función supera 9 |
| Pruebas | Vitest | JUnit con contenedores reales | una falla |
| CRAP | `crap.mjs web` | `crap.mjs taller` | una función llega a 10 |
| Duplicación | jscpd | CPD | hay un bloque repetido |
| Mutación | Stryker | PIT | sobrevive un cambio |

## Por qué mutación y no solo cobertura

La cobertura dice qué líneas se ejecutaron, no si alguna prueba notaría un error en ellas. La mutación cambia el código a propósito, por ejemplo un `+` por un `-`, y exige que falle alguna prueba.

Un caso real: con más del 99 % de líneas cubiertas, un cambio de signo al colocar los edificios de la ciudad pasó inadvertido. Ninguna prueba tenía más de cuatro tecnologías, que es cuando empieza la segunda calle. Se añadió esa prueba.

La mutación se aplica a las reglas puras (`dominio` y `veredicto`). *Se cede:* unos minutos por pasada.

## CRAP

`CRAP = c² × (1 − cobertura)³ + c`, donde `c` es la complejidad. Con todo cubierto equivale a la complejidad; una función sin pruebas y con tres caminos ya da 12 y no pasa.

## Los retos también se prueban

Una prueba recorre todos los retos y exige que cada solución apruebe y que cada código inicial no apruebe.

## Qué no cubren

- El aspecto y el dibujo 3D: en las pruebas el pintor es falso, y se miran en el navegador.
- El parecido entre funciones que no son copia literal.
- Las lecciones que nombran herramientas no ejecutadas; el propio texto lo dice.
