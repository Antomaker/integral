# Arquitectura

**Español** · [English](Architecture.md)

## Las piezas

| Carpeta | Qué hace | Tecnología |
|---|---|---|
| `contenido/` | Lecciones, preguntas, retos y modelos 3D ya exportados de Blender | Markdown, JSON y glTF |
| `web/` | Enseña, pregunta y guarda el progreso | React, TypeScript, Three.js |
| `taller/` | Compila, ejecuta y evalúa los retos | Java, Spring Boot, Docker |
| `atlas/` | Curso de arquitectura que la web incluye en un marco | JavaScript |
| `herramientas/` | Arranque, controles y recuento de ofertas | Node |

## La regla de dependencias

Dentro de la web hay tres carpetas. `vista` usa `borde` y `dominio`; `borde` usa `dominio`; `dominio` no usa ninguna de las otras dos.

- **`dominio`**: reglas puras. La fecha y el azar entran como parámetros, así que una prueba no depende del reloj.
- **`borde`**: la red, `localStorage` y la escena 3D. `escena.ts` es el único archivo que conoce Three.js.
- **`vista`**: componentes que muestran y avisan, sin decidir reglas.

El taller sigue la misma idea: `veredicto` son reglas puras, `ejecucion` lanza contenedores y `api` recibe HTTP.

## Qué pasa al enviar un reto

```mermaid
sequenceDiagram
  actor Alumno
  participant Web
  participant Taller
  participant Contenedor
  Alumno->>Web: Probar mi código
  Web->>Taller: código y pruebas
  Taller->>Contenedor: compilar y ejecutar, con límite de tiempo
  Contenedor-->>Taller: salida y código de fin
  Taller-->>Web: aprobado, fallo, no-ejecuta o tiempo
  Web->>Web: guarda el intento
  Web-->>Alumno: resultado y detalle
```

Si el taller no responde, la web lo dice y no guarda ningún intento: una avería no se confunde con un error del alumno.

## Decisiones

**Solo se guardan intentos.** El repaso, los escudos, las etapas abiertas y la ciudad se calculan a partir de ellos. Importar dos veces el mismo archivo deja el mismo estado. *Se cede:* hay que recalcular al abrir.

**La respuesta correcta es un texto, no una posición.** Las opciones se barajan siempre, y la posición no puede delatar la respuesta.

**Los datos se validan una vez, al entrar.** El contenido, el progreso guardado y las respuestas de la red pasan por un esquema. Dentro se confía en el tipo. *Se cede:* si falta un archivo de contenido, la app no abre; a cambio, dice cuál falta.

**En SQL y MongoDB se comparan los datos, no la consulta.** El código del alumno corre primero, y después una comprobación mira cómo quedaron los datos. Hay muchas consultas correctas para un mismo encargo.

**La demo pública no lleva taller.** Es la misma web en GitHub Pages, publicada al unir a `main`. El taller ejecuta código ajeno y no está pensado para internet. *Se cede:* en la demo los retos se leen y se escriben, pero no se comprueban.

**Sin cuentas ni servidor.** El progreso vive en el navegador y se exporta en un archivo. *Se cede:* no se sincroniza entre equipos.
