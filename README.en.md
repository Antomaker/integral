# Integral

[Español](README.md) · **English**

[![Quality](https://github.com/Antomaker/integral/actions/workflows/calidad.yml/badge.svg)](https://github.com/Antomaker/integral/actions/workflows/calidad.yml)

An app to prepare for software development interviews. You read a short lesson, practise, and solve Java, SQL and MongoDB challenges **that are compiled and run for real**. Every technology you master raises a building in your city. The app itself is in Spanish.

**[Try it in your browser](https://antomaker.github.io/integral/)**, nothing to install. The demo does not run the coding challenges: for that, [download it](#try-it).

![The city: one tower per technology and one floor per part mastered](docs/capturas/ciudad.png)

| A challenge runs in a container | The route comes from real job ads |
|---|---|
| ![Editor with the Producto challenge](docs/capturas/reto.png) | ![Route for a Java backend role](docs/capturas/empleo.png) |

## What is inside

- **13 learning paths**: Java, SQL, Spring Boot, MongoDB, React, Three.js, Git, Docker, CI/CD, algorithms, system design, AI agents and scraping. That is 205 lessons and 1,355 questions.
- **A final project**: building an online shop in 20 stages, with 30 coding challenges.
- **Spaced repetition** by concept, and timed mock exams.
- **What each role asks for**, counted from 436 job ads, plus a search for open positions.

## Architecture

```mermaid
flowchart LR
  contenido["contenido/<br/>Markdown and JSON"] -->|validated on load| dominio
  subgraph web["web/ · React and TypeScript"]
    vista["vista<br/>screens"] --> dominio["dominio<br/>pure rules"]
    vista --> borde["borde<br/>network, storage, 3D"]
    borde --> dominio
  end
  borde -->|local HTTP| api
  subgraph taller["taller/ · Spring Boot"]
    api --> ejecucion["ejecucion<br/>runs the code"] --> veredicto["veredicto<br/>pure rules"]
  end
  ejecucion --> java["Java 25 container<br/>one per challenge, no network"]
  ejecucion --> bases["PostgreSQL and MongoDB"]
```

| Decision | Why | Trade-off |
|---|---|---|
| Pure rules kept apart from network, storage and screen | They are tested without a browser or Docker | More files |
| Learner code runs in a single-use container | It cannot touch the machine or other challenges | Docker is required |
| Only attempts are stored; progress is computed | No two pieces of data can contradict each other | It is recomputed on load |
| Content lives in files, not in a database | It is reviewed and versioned like code | Publishing needs a build |

More in the [documentation](docs/wiki/Home-en.md): [architecture](docs/wiki/Architecture.md), [quality](docs/wiki/Quality.md), [sandbox security](docs/wiki/Sandbox-security.md), [adding content](docs/wiki/Adding-content.md) and [working with AI agents](docs/wiki/Working-with-agents.md).

## Quality

On every change, GitHub Actions runs the same checks as `npm run calidad`:

| Check | Limit |
|---|---|
| Tests | 483 for the web and 98 for the server, the latter against real containers |
| Mutation testing (Stryker and PIT) | 100%: no change to the rules may go unnoticed |
| Complexity per function | 9 at most |
| CRAP score | below 10 |
| Duplicated code | none |
| Types and warnings | strict TypeScript; Java with `-Xlint:all -Werror` |

## Try it

You need Node 24, Java 25 and Docker running.

```bash
git clone https://github.com/Antomaker/integral.git
cd integral
npm ci --prefix web
docker pull postgres:16 && docker pull mongo:8
npm start
```

Open http://localhost:5173. The first start builds the image for the Java challenges and takes a few minutes. To read, practise and see the city, the web alone is enough: `npm run dev --prefix web`.

## Author

**Antonio De Lavalle**, backend developer and programming lecturer · [GitHub](https://github.com/Antomaker)

## Built with

React 19 · TypeScript · Vite · Three.js · Vitest · Stryker · Java 25 · Spring Boot 4.2 · JUnit · PIT · PostgreSQL 16 · MongoDB 8 · Docker · Blender
