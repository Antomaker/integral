# Añadir contenido

**Español** · [English](Adding-content.md)

Una lección, una pregunta o un reto nuevos son archivos en `contenido/`. La app valida las fichas al abrir y dice qué archivo falta o está mal. El texto de cada lección se descarga al abrirla; las pruebas (`npm test` en `web/`) comprueban que ninguno esté vacío y que los pasos de la animación vayan en orden.

## Una lección de un camino

1. Añade el tema en `contenido/formacion.json`, dentro de su tramo.
2. Escribe `contenido/formacion/<tecnología>/<tema>.md`: una idea, código ejecutado y una línea «**Qué cedes:**».
3. Añade sus preguntas en `contenido/bancos/<banco>.json` con ese mismo `tema`.

## Una etapa de la tienda

Una carpeta en `contenido/etapas/<id>/` con `etapa.json`, `actividades.json` y los archivos de cada paso. Un reto lleva:

| Archivo | Para qué |
|---|---|
| `<id>.enunciado.md` | Qué hay que conseguir |
| `<id>.pistas.md` | Dos o más, de qué pensar a casi el código |
| `<id>.inicial.*` | El código de partida; no debe aprobar |
| `<id>.solucion.*` | La solución; debe aprobar |
| `<id>.pruebas.java` | Las pruebas, si es de Java |
| `<id>.comprobacion.*` y `<id>.esperado.json` | Qué se mira y qué debe salir, si es de SQL o MongoDB |

## Reglas

- Todo lo que un reto exige se ha enseñado antes.
- El código de una lección se ejecuta antes de publicarla. Si no se pudo, el texto lo dice.
- Los identificadores no se cambian: el progreso guardado los usa.
