Una prueba **inestable** (*flaky*) pasa unas veces y falla otras, con el mismo código. Es peor que una prueba rota: enseña al equipo a no creer en el rojo.

## La cuenta

Cada prueba falla sola 1 de cada 1.000 veces. Parece poco. Con 500 pruebas:

```text
1 − 0,999⁵⁰⁰ = 39 %
```

**Casi 4 de cada 10 ejecuciones salen rojas** sin que nadie rompa nada.

## De dónde salen

| Causa | Arreglo |
|---|---|
| Esperar un tiempo fijo (`sleep 2`) | esperar a que **ocurra** algo, con un límite |
| La hora o la zona horaria | pasar la fecha como dato |
| El azar | semilla fija |
| El orden: una prueba deja datos a otra | cada una prepara lo suyo |
| Un servicio de fuera | uno falso, o un contenedor propio |

Aquí el reloj y el azar entran como parámetros en las reglas. Así, la prueba de «repasar dentro de tres días» no depende de qué día es hoy.

## Repetir no es arreglar

Reintentar la prueba sola hasta que pase tapa dos cosas: la prueba mala y el **error real** que solo sale a veces, como dos hilos que se pisan.

Si no puedes arreglarla hoy, apártala de las obligatorias, con una tarea a nombre de alguien y una fecha. Una lista de apartadas sin fecha es una lista de pruebas borradas.

## Siempre con un límite

```yaml
on: push
jobs:
  web:
    runs-on: ubuntu-latest
    timeout-minutes: 30
    steps:
      - run: echo probar
```

Sin `timeout-minutes`, un programa colgado ocupa la máquina hasta 6 horas.

**Qué cedes:** probar contra una base real encuentra más errores y da más ocasiones de fallar. Muchas pruebas rápidas y aisladas, y unas pocas de verdad.

**En la entrevista:** «Una prueba falla a veces. ¿Qué haces?» Buscar qué cambia entre una vez y otra; no subir el número de reintentos.
