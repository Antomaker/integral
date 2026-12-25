Git no dice cómo debe trabajar un equipo. Estas son las prácticas más comunes, y lo que cuesta cada una.

## Pull request

Subes tu rama y pides que se fusione. Otros revisan, comentan y las pruebas automáticas corren antes de que entre. No es una orden de Git: la dan GitHub, GitLab y similares. Si no tienes permiso de escritura, trabajas en un **fork** (tu copia) y la pides desde ahí.

Al cerrarla, «Squash and merge» mete toda la rama como **un** commit en main.

## Dos formas de organizar las ramas

| | Basado en el tronco | Git Flow |
|---|---|---|
| Ramas | De horas o un día | develop, release, hotfix… de semanas |
| Fusiones | Pequeñas y frecuentes | Grandes y planificadas |
| Necesita | Buenas pruebas automáticas | Más coordinación |

## Proteger main

En el servidor se puede exigir que main solo cambie por pull request, con revisión y con la **integración continua** en verde (compilar y probar en cada push).

## Secretos

Una contraseña que entró en el historial está comprometida aunque la borres del archivo después: quien tenga una copia puede leer el commit antiguo. Se cambia.

**Qué cedes:** cada control (revisión, pruebas, ramas protegidas) hace que un cambio tarde más en llegar a main. Sin ellos, llega antes, y también llegan antes los errores.
