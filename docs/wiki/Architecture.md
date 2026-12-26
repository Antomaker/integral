# Architecture

[Español](Arquitectura.md) · **English**

## The parts

| Folder | What it does | Technology |
|---|---|---|
| `contenido/` | Lessons, questions, challenges and 3D models already exported from Blender | Markdown, JSON and glTF |
| `web/` | Teaches, asks and stores progress | React, TypeScript, Three.js |
| `taller/` | Compiles, runs and grades challenges | Java, Spring Boot, Docker |
| `atlas/` | Architecture course the web embeds in a frame | JavaScript |
| `herramientas/` | Start-up, checks and job ad counting | Node |

## The dependency rule

The web has three folders. `vista` uses `borde` and `dominio`; `borde` uses `dominio`; `dominio` uses neither of the other two.

- **`dominio`**: pure rules. Date and randomness come in as parameters, so no test depends on the clock.
- **`borde`**: the network, `localStorage` and the 3D scene. `escena.ts` is the only file that knows about Three.js.
- **`vista`**: components that show and notify, without deciding rules.

The server follows the same idea: `veredicto` holds pure rules, `ejecucion` starts containers and `api` receives HTTP.

## What happens when you submit a challenge

```mermaid
sequenceDiagram
  actor Learner
  participant Web
  participant Server as Taller
  participant Container
  Learner->>Web: Run my code
  Web->>Server: code and tests
  Server->>Container: compile and run, with a time limit
  Container-->>Server: output and exit code
  Server-->>Web: passed, failed, does not run or timed out
  Web->>Web: stores the attempt
  Web-->>Learner: result and detail
```

If the server does not answer, the web says so and stores no attempt: an outage is never mistaken for a learner's error.

## Decisions

**Only attempts are stored.** Reviews, badges, open stages and the city are computed from them. Importing the same file twice leaves the same state. *Trade-off:* they are recomputed on load.

**The right answer is a text, not a position.** Options are always shuffled, so position cannot give the answer away.

**Data is validated once, on the way in.** Content, stored progress and network responses go through a schema. Inside, the type is trusted. *Trade-off:* if a content file is missing, the app does not open; in return, it says which one.

**SQL and MongoDB challenges compare data, not queries.** The learner's code runs first, then a check looks at how the data ended up. Many queries are correct for the same task.

**The public demo has no challenge server.** It is the same web app on GitHub Pages, published on every merge to `main`. The server runs untrusted code and is not meant for the internet. *Trade-off:* in the demo, challenges can be read and written, but not checked.

**No accounts and no remote server.** Progress lives in the browser and can be exported to a file. *Trade-off:* it does not sync between machines.
