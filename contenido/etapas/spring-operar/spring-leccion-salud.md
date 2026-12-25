Quien cuida la tienda pregunta a cada copia cada pocos segundos. Son **dos preguntas**, y confundirlas tira tiendas enteras:

| | Pregunta | Si contesta que no |
|---|---|---|
| **Viva** (*liveness*) | ¿te has quedado colgada? | la **reinician** |
| **Lista** (*readiness*) | ¿puedes atender ahora? | dejan de **mandarle clientes** |

{{paso 4}}

## El error caro

Cae la base. Alguien puso la comprobación de la base en «viva». Todas las copias contestan que no, y **las reinician a todas**. Arrancan, la base sigue caída, y otra vez. Cuando la base vuelve, no hay ninguna copia en pie para atender.

Reiniciar no arregla una base caída. La regla:

- **Viva** mira solo hacia **dentro**. Si puede contestar, está viva.
- **Lista** mira también **fuera**, a lo que necesita para trabajar.

## Ni todo es imprescindible

¿Falla el correo? Se puede vender, y el aviso saldrá después. Si lo pones en «lista», un fallo del correo **cierra la tienda**. Solo entra lo que de verdad impide atender. Lo demás se cuenta, pero no cierra.

## Con qué se contesta

Con el código HTTP, porque es lo que miran las máquinas: **`200`**, bien. **`503`**, ahora no. En el cuerpo, el detalle para las personas.

En un proyecto de Spring Boot esto viene hecho: se llama **Actuator** y contesta en `/actuator/health/liveness` y `/actuator/health/readiness`. Trae además medidas: cuántas peticiones, cuánto tardan, cuántas fallan. Ojo con lo que enseña: alguna de sus rutas descarga la memoria entera del programa, con contraseñas dentro. Se abre solo lo que se usa.

Antes de usarlo, lo escribirás a mano una vez. Así sabrás qué está contestando.

## Lo que cedes

Una comprobación pregunta cada pocos segundos, en cada copia. Si es lenta, molesta; si es demasiado exigente, deja fuera copias que funcionaban. Tiene que ser corta y con límite de tiempo.
