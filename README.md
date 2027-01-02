# Integral

**Español** · [English](README.en.md)

[![Calidad](https://github.com/Antomaker/integral/actions/workflows/calidad.yml/badge.svg)](https://github.com/Antomaker/integral/actions/workflows/calidad.yml)

Aplicación para preparar entrevistas técnicas de desarrollo. Lees una lección corta, practicas y resuelves retos de Java, SQL y MongoDB **que se compilan y se ejecutan de verdad**. Cada tecnología que dominas levanta un edificio en tu ciudad.

**[Pruébala en el navegador](https://antomaker.github.io/integral/)**, sin instalar nada. La demo no ejecuta los retos de código: para eso, [descárgala](#probarlo).

![La ciudad: una torre por tecnología y una planta por cada parte dominada](docs/capturas/ciudad.png)

| Un reto se ejecuta en un contenedor | La ruta sale de ofertas de empleo reales |
|---|---|
| ![Editor con el reto Producto](docs/capturas/reto.png) | ![Ruta para backend con Java](docs/capturas/empleo.png) |

## Qué incluye

- **13 caminos**: Java, SQL, Spring Boot, MongoDB, React, Three.js, Git, Docker, CI/CD, algoritmos, diseño de sistemas, agentes de IA y scraping. Son 205 lecciones y 1.355 preguntas.
- **Un desafío final**: construir una tienda en 20 etapas, con 30 retos de código.
- **Repaso espaciado** por concepto y simulacros con tiempo.
- **Qué pide cada puesto**, según 436 ofertas contadas, y un buscador de vacantes abiertas.

## Arquitectura

```mermaid
flowchart LR
  contenido["contenido/<br/>Markdown y JSON"] -->|se valida al abrir| dominio
  subgraph web["web/ · React y TypeScript"]
    vista["vista<br/>pantallas"] --> dominio["dominio<br/>reglas puras"]
    vista --> borde["borde<br/>red, disco y 3D"]
    borde --> dominio
  end
  borde -->|HTTP local| api
  subgraph taller["taller/ · Spring Boot"]
    api --> ejecucion["ejecución"] --> veredicto["veredicto<br/>reglas puras"]
  end
  ejecucion --> java["Contenedor Java 25<br/>uno por reto, sin red"]
  ejecucion --> bases["PostgreSQL y MongoDB"]
```

| Decisión | Por qué | Qué se cede |
|---|---|---|
| Reglas puras separadas de la red, el disco y la pantalla | Se prueban sin navegador ni Docker | Más archivos |
| El código del alumno corre en un contenedor de un solo uso | No toca el equipo ni otros retos | Hace falta Docker |
| Solo se guardan los intentos; el progreso se calcula | No hay dos datos que puedan contradecirse | Se recalcula al abrir |
| El contenido son archivos, no una base de datos | Se revisa y se versiona como el código | Publicar exige compilar |

El detalle está en la [documentación](docs/wiki/Home.md): [arquitectura](docs/wiki/Arquitectura.md), [calidad](docs/wiki/Calidad.md), [seguridad del taller](docs/wiki/Seguridad-del-taller.md), [cómo añadir contenido](docs/wiki/Añadir-contenido.md) y [cómo colaborar con agentes de IA](docs/wiki/Colaborar-con-agentes.md).

## Calidad

En cada cambio, GitHub Actions pasa los mismos controles que `npm run calidad`:

| Control | Límite |
|---|---|
| Pruebas | 483 en la web y 98 en el taller, estas contra contenedores reales |
| Mutación (Stryker y PIT) | 100 %: ningún cambio en las reglas puede pasar inadvertido |
| Complejidad por función | 9 como máximo |
| CRAP | menor que 10 |
| Código duplicado | ninguno |
| Tipos y avisos | TypeScript estricto; Java con `-Xlint:all -Werror` |

## Probarlo

Necesitas Node 24, Java 25 y Docker encendido.

```bash
git clone https://github.com/Antomaker/integral.git
cd integral
npm ci --prefix web
docker pull postgres:16 && docker pull mongo:8
npm start
```

Abre http://localhost:5173. El primer arranque prepara la imagen de los retos de Java y tarda unos minutos. Para leer, practicar y ver la ciudad basta la web: `npm run dev --prefix web`.

## Autor

**Antonio De Lavalle**, desarrollador backend y docente de programación · [GitHub](https://github.com/Antomaker)

## Tecnologías

React 19 · TypeScript · Vite · Three.js · Vitest · Stryker · Java 25 · Spring Boot 4.2 · JUnit · PIT · PostgreSQL 16 · MongoDB 8 · Docker · Blender
