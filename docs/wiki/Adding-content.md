# Adding content

[Español](Añadir-contenido.md) · **English**

A new lesson, question or challenge is a set of files in `contenido/`. The app validates the metadata on load and says which file is missing or wrong. Each lesson's text is downloaded when you open it; the tests (`npm test` in `web/`) check that none is empty and that the animation steps are in order.

## A lesson in a path

1. Add the topic to `contenido/formacion.json`, inside its section.
2. Write `contenido/formacion/<technology>/<topic>.md`: one idea, code that was run, and a trade-off line starting with «**Qué cedes:**».
3. Add its questions to `contenido/bancos/<bank>.json` with that same `tema`.

## A stage of the shop

A folder in `contenido/etapas/<id>/` with `etapa.json`, `actividades.json` and the files for each step. A challenge has:

| File | Purpose |
|---|---|
| `<id>.enunciado.md` | What to achieve |
| `<id>.pistas.md` | Two or more hints, from what to think about to almost the code |
| `<id>.inicial.*` | The starting code; it must not pass |
| `<id>.solucion.*` | The solution; it must pass |
| `<id>.pruebas.java` | The tests, for Java |
| `<id>.comprobacion.*` and `<id>.esperado.json` | What is checked and what must come out, for SQL or MongoDB |

## Rules

- Everything a challenge requires has been taught before.
- The code in a lesson is run before publishing it. If it could not be, the text says so.
- Ids never change: stored progress uses them.
