# App integral: reglas de código

Se aplican a todo lo que se escriba en `integral/`. Salen de `/ub-mode`, que el usuario pidió mantener en este proyecto. Qué se construye y por qué: [EVALUACION.md](EVALUACION.md). El atlas conserva sus propias reglas en el `CLAUDE.md` de la raíz.

Orden de trabajo: **que funcione, que esté bien, que quede limpio**. Una unidad pequeña cada vez, comprobada antes de empezar la siguiente.

## Funciones

1. **Una función hace una cosa** y su nombre la dice. Si el nombre necesita una «y», son dos funciones.
2. **Complejidad ciclomática de 9 como máximo y CRAP menor que 10.** CRAP = c² × (1 − cobertura)³ + c: con todo cubierto equivale a la complejidad; sin pruebas, una función con tres caminos ya da 12 y no pasa.
3. **Las reglas del dominio son funciones puras**: repaso, desbloqueo y veredictos. Reciben datos y devuelven datos. La fecha y el azar entran como parámetros.
4. **Los efectos van en el borde**: red, disco, reloj y pantalla. Un componente React muestra y avisa; no decide reglas.
5. **Sin parámetros booleanos que cambien lo que hace la función**: dos funciones, o un tipo con nombre.
6. **Retorno temprano** en vez de `if` anidados.
7. **Comentarios solo para el porqué.** Si hay que explicar qué hace el código, se renombra o se divide.

## Datos y tipos

1. **La forma del dato se decide antes que la lógica.** Los casos distintos son tipos distintos (unión discriminada en TypeScript, `sealed interface` y `record` en Java), de modo que el estado inválido no se pueda escribir.
2. **Lo externo se valida una sola vez, al entrar**: contenido, archivo importado, progreso guardado y peticiones al taller. Dentro se confía en el tipo.
3. **No se silencia al compilador**: sin `any`, `@ts-ignore`, `!` ni `as` para forzar un tipo; en Java, sin `@SuppressWarnings` ni `null` como resultado de una función propia.
4. **Cada decisión vive en un solo sitio.** Progreso y repaso se calculan desde los intentos; no se guardan aparte.
5. **Repetir una operación deja el mismo estado**: importar, completar una actividad o reiniciar el taller.
6. **Los nombres del dominio son los del vocabulario** de `EVALUACION.md`: ruta, etapa, actividad, concepto, intento, taller. Si hace falta otro, se añade allí primero.

## Pruebas

1. **Primero la prueba, y se ve fallar** por la razón esperada. Después, el cambio mínimo que la hace pasar.
2. **Se prueba lo que ve quien usa el código**, no cómo está hecho por dentro.
3. Si la prueba seguiría pasando con funciones que no devuelven nada, se borra.
4. Si una prueba honesta no es práctica, no se escribe una mala: se deja anotado qué queda sin cubrir.
5. **Un error se reproduce con una prueba** antes de arreglarlo, y se arregla la causa.

## Mantenibilidad

- **Quitar antes que añadir.** Sin capas, opciones ni dependencias para un futuro hipotético.
- **Una dependencia nueva se justifica** con lo que aporta y lo que cuesta.
- **Código muerto fuera**; git ya guarda el historial.
- **Al refactorizar no se cambia el comportamiento**: pruebas en verde antes y después, separado de cualquier función nueva.
- **Contenido nuevo es un archivo nuevo** en `contenido/`, sin tocar la app.

## Controles

Todos se pasan con **un comando**, desde `integral/` y con Docker encendido. Se detiene en el primero que falla:

```
npm run calidad
```

ub-mode nombra *crapper*, *dryer* y *mutator*, que no están instaladas en este equipo. Estos son los equivalentes:

| Control | `web/` | `taller/` | Falla si |
|---|---|---|---|
| Herramientas | `node --test` | | una prueba del recuento falla |
| Tipos | `tsc` estricto con `noUncheckedIndexedAccess` | compilador con `-Xlint:all -Werror` | hay un error o aviso |
| Complejidad | ESLint (`eslint.config.js`) | PMD (`pmd.xml`) | una función supera 9 |
| Pruebas | Vitest | JUnit contra contenedores reales | una prueba falla |
| CRAP | `herramientas/crap.mjs web` | `herramientas/crap.mjs taller` | una función llega a 10 |
| Duplicación | jscpd, 50 tokens | CPD, 60 tokens | hay un bloque repetido |
| Mutación | Stryker en `src/dominio` | PIT en `veredicto` | sobrevive un mutante |

- **GitHub Actions** (`.github/workflows/calidad.yml`) pasa los mismos controles en cada cambio, en dos trabajos: `calidad.mjs web` y `calidad.mjs taller`. Un control nuevo se añade en `calidad.mjs`, no en el flujo.
- Las cifras de `README.md` se cuentan a mano: actualízalas al añadir caminos, preguntas o pruebas.
- jscpd y CPD buscan bloques copiados; no calculan la similitud de 0,8 que pide *dryer*. El parecido sin copia literal se revisa a mano.
- Una excepción se escribe junto al código, con su motivo. Hoy hay tres: en `atlas.ts` y `calzada.ts` (mutantes equivalentes) y en `personaje.ts` (una rama que no se alcanza).
- Los controles no cubren el aspecto ni el dibujo 3D (en las pruebas el pintor es falso): ancho de 375 px, claro y oscuro se miran en el navegador.

## Arrancar

`npm start` desde `integral/` enciende el taller (8090, que levanta PostgreSQL y MongoDB) y la web (http://localhost:5173). La primera vez: `npm install` en `web/` y `docker pull mongo:8`. Antes de arrancar, `herramientas/imagen.mjs` prepara la imagen `integral-java` (Java 25, Hibernate, Spring Data JPA, H2, Spring MVC con MockMvc, Jackson, Hibernate Validator, JUnit, AssertJ y Mockito, declarados en `taller/java/pom.xml`); solo la primera vez necesita red. El taller no descarga imágenes por su cuenta al evaluar un reto: si lo arrancas suelto, ejecuta antes `node herramientas/imagen.mjs`. La imagen lleva además `bibliotecas.aot`, las clases de esas bibliotecas ya preparadas por `taller/java/Calentar.java`: sin ella, un reto con Spring tarda 4,2 s de los 5 permitidos; con ella, menos de 2. Cuesta unos 80 MB. **Solo sirve si `EjecutorJava` usa las mismas opciones de Java y el mismo principio de classpath que el `Dockerfile`**: si cambias unas, cambia las otras. Para Claude Code, la vista previa usa `integral-web` e `integral-taller` de `.claude/launch.json`.

## Dónde va cada cosa

| Parte | Qué hay |
|---|---|
| `contenido/mapa.json` | Capítulos, y lo previsto para las etapas sin escribir |
| `contenido/formacion.json`, `formacion/<id>/` | Los caminos por tecnología: tramos y temas, una lección `<tema>.md` por tema, y el escudo `formacion/<tramo>.glb` |
| `contenido/etapas/<id>/` | `etapa.json`, `actividades.json` (todos los pasos, en orden) y los archivos de cada lección y cada reto |
| `contenido/puestos.json`, `mercado.json` | Los puestos con sus pasos, y el recuento de ofertas. El segundo lo escribe `herramientas/mercado.mjs` |
| `contenido/bancos/<id>.json` | Preguntas de práctica por temas. `DESCARTES.md` dice qué preguntas antiguas no pasaron y por qué |
| `contenido/ciudad/*.glb` | Modelos comunes: edificio, obra, parcela, calle, sol y el constructor |
| `contenido/ciudad/intro.mp4`, `intro.jpg` | La intro y su última imagen. Se generan con `blender/intro.py` |
| `blender/tecnologias.py` | Las torres de la ciudad, una por tecnología |
| `blender/ciudad.py`, `piezas.py` | Guion que dibuja y anima los modelos. `ciudad.blend` se genera con él. `escudos.py`: un escudo por tramo. `personaje.py`: el constructor |
| `web/src/dominio/` | Reglas puras: contenido, formación, progreso, repaso, simulacro, ciudad, respaldo, direcciones |
| `web/src/borde/` | Archivos, modelos, `localStorage`, el atlas, la llamada al taller y la escena 3D (`escena.ts`, lo único que conoce Three.js) |
| `web/src/vista/` | Componentes |
| `web/atlas.plugin.ts`, `atlas.vestido.html` | Sirve `atlas/` en `/atlas/`; el segundo le pone la letra y los colores de Integral y quita su XP. Una actividad `atlas` lo abre en su lección llamando a su función `lesOpen` (`borde/atlas.ts`) |
| `atlas/` | Copia del proyecto `Desktop/atlas`, que `herramientas/atlas.mjs` renueva al arrancar y al pasar los controles: **se edita el original**, no la copia. Está aquí para que el repositorio funcione solo |
| `docs/wiki/`, `docs/capturas/` | La documentación para quien llega de fuera, enlazada desde `README.md`. **Todo va en español y en inglés** (lo pidió el usuario): cada página tiene su pareja, y se cambian las dos |
| `taller/java/` | La imagen donde corren los retos de Java, con las bibliotecas que pueden usar |
| `taller/…/veredicto/`, `ejecucion/`, `api/` | Reglas puras, contenedores y bases, y HTTP |

**Formación y desafío final** (lo pidió el usuario el 11-dic-2026): la app se abre en `#/`, donde se elige Java, Spring Boot, React, Three.js, MongoDB, Git, Docker, Algoritmos, Diseño de sistemas, Agentes de IA o Scraping. Cada una es un camino de **tramos**, y cada tramo da un **escudo**: se practican sus temas (5 aciertos por tema, o todos si tiene menos) y se aprueba un examen corto. La tienda está en `#/tienda` y es el desafío final: `"escudos": ["java-objetos"]` en `etapa.json` dice qué escudos pide la etapa. Los tramos no se bloquean entre sí, y una etapa ya completa no se vuelve a cerrar.

- **Las preguntas salen de los bancos**, sin copiarlas: el id del tema es el del banco, y cada tema va en un solo tramo. Al practicar se gastan cinco y el resto se guarda para el examen.
- **Aprobar se guarda como un intento más**, `escudo-<tramo>` (`sello` en `dominio/formacion.ts`). **No cambies los ids de los tramos**: borraría escudos ganados.
- **Git** (lo pidió el usuario el 11-dic-2026: «un módulo de git para aprenderlo») no viene de sus aplicaciones: sale de la documentación de git-scm.com, y cada orden y cada mensaje de las lecciones y del banco `git.json` se ejecutó con git 2.52 en una carpeta temporal. Ninguna etapa de la tienda pide sus escudos, así que salen como optativos. Su escudo usa el azul de «Arquitectura».
- **Docker** (lo pidió el usuario el 23-dic-2026) sigue su proyecto `docker/fundamentos-docker-react`, y lo ejecutable se probó con Docker 29.8. Cuatro afirmaciones de allí no se cumplen y aquí van corregidas: el valor de un `ARG` se ve en `docker history`; `docker restart` no aplica variables nuevas; `docker volume prune` no borra los que tienen nombre; y `.NetworkSettings.IPAddress` ya no existe.
- **React** (lo pidió el usuario el 22-dic-2026: «falta react para conectar las apps de spring boot») sigue react.dev, y todo gira en torno a una pantalla que usa una API de Spring Boot. El código se ejecutó con React 19 y TypeScript contra una API real de Spring Boot 4.2 con Spring Security, y CORS se miró en el navegador. Dos cosas que salieron de ahí y no se deben «corregir»: el 400 de `@Valid` no dice qué campo falla hasta que lo añades, y con las reglas de CORS puestas solo en Spring MVC (`addCorsMappings`) el 401 sale sin su cabecera; por eso se enseña `CorsConfigurationSource`. No se probaron TanStack Query, React Hook Form ni las cookies `HttpOnly`: solo se nombran. Va antes que Three.js con R3F, que lo necesita.
- **Scraping** (lo pidió el usuario el 23-dic-2026: «enseña en la app cómo hacerlo») explica cómo se hizo `mercado.json`. Su código se ejecutó con Node 24 y Cheerio.
- **Three.js** (lo pidió el usuario el 23-dic-2026: «sigue con three js y r3f») sigue el manual de threejs.org y la documentación de R3F, y termina en un escaparate con los productos de Spring Boot. Su carpeta `Desktop/three.js` es el arranque de un curso de pago: no se copió nada. Las medidas (sombras, llamadas, memoria, proporción, color) salieron de un navegador con Three.js 0.187 y R3F 9.8. Dos cosas que no se deben «corregir»: se enseña `Timer` porque `Clock` está retirado, y dos `<primitive>` del mismo modelo solo enseñan uno. No se probaron la compresión Draco o Meshopt, `shadow.bias` ni una pantalla de 144 Hz (es una cuenta). Ninguna oferta del recuento nombra Three.js: por eso no está en `puestos.json`, y sus escudos son optativos.
- **Agentes de IA** (lo pidió el usuario el 23-dic-2026: «empieza con agentes») toma el orden de sus apuntes (`Desktop/ia traning`, un curso ajeno: no se copió nada) y la documentación de Claude Code, la API de Claude, MCP y OWASP. **No se llamó a ningún modelo real**: no hay clave. El bucle, los errores, los topes y la salida estructurada se ejecutaron con el SDK de TypeScript 1.25 y el de Java 3.27 (con Spring Boot 4.2) contra un servidor que imita las respuestas; el servidor MCP, con un cliente MCP real; la búsqueda de RAG, con vectores escritos a mano. `toolRunner` de Java está en beta. Cosas de los apuntes que ya no se cumplen y no se deben «corregir»: `CLAUDE.md` se lee al empezar la sesión, no antes de cada acción; se recomiendan menos de 200 líneas, no 500; los comandos propios son *skills*; y RAG reduce las alucinaciones, no las elimina. Los modos, los precios y los nombres de los modelos cambian cada pocos meses: revísalos.
- **Diseño de sistemas** (lo pidió el usuario el 23-dic-2026) sigue el orden de los módulos «Scaling a Service», «Databases and Replication», «Queues and Streams» y «Design Walkthroughs» de sysdojo (learnsystem.design). **Sus condiciones no dejan volver a publicar sus textos, preguntas, dibujos ni código**: solo citar trozos cortos con enlace. Por eso todo está escrito aquí, las cifras salen de simulaciones propias con semilla fija y doce lecciones enlazan la fuente. «Llevar la entrevista» no viene de allí. Si se añaden más módulos suyos, igual. El anillo y la LRU se ejecutaron con Java 25. Los códigos, el cursor y la numeración del chat, con PostgreSQL 16; el `301` y el `302`, en un navegador sin ventana (el panel de la app tiene la caché apagada y no sirve para medirlo). Lo de réplicas y particiones, con dos PostgreSQL 16 y un MongoDB 8 repartido en dos máquinas; los quórums y Merkle, simulados. Las colas, con RabbitMQ 4.4, Spring Boot 4.2 y un Kafka de un solo nodo; los topes y los carriles, simulados. No «corrijas» que `basicNack` no cuenta para el límite de entregas: cambió en RabbitMQ 4.3 y se comprobó. Las cifras del muro son cuentas. No se ejecutaron nginx, Cassandra, Debezium, Redis Cluster, TinyLFU, Maglev, `ScrollPosition` ni un WebSocket. La caducidad y las avalanchas no se repiten: están en la etapa `arquitectura-cache`; copia síncrona, retraso, relevo y votación tampoco: están en `arquitectura-caida` y `datos-replicas`. Ninguna etapa pide sus escudos.
- **Algoritmos** (lo pidió el usuario el 24-dic-2026: «algoritmos y estructuras de datos simples y complejas») va de lo simple a lo complejo en seis tramos, con texto propio y enlaces a la documentación de Java y a Algorithms, 4.ª edición, de Princeton. El código de las lecciones se ejecutó con Java 25 y se comparó con soluciones por fuerza bruta (183.574 comprobaciones). Los tiempos son de este equipo: vuelve a medirlos si cambias el código. No está en `puestos.json` porque el recuento de ofertas no lo busca, y sus escudos son optativos.
- **La lección de un tema** es corta: una idea, código comprobado y una línea «**Qué cedes:**». Sigue `java_learn`, `Spring_learn` y `mongodb-prep`. Si algo no se puede ejecutar aquí, el texto lo dice.
- **Tecnología nueva:** además, su forma en `FORMAS` de `blender/tecnologias.py`, dibujada con `-- torre_<id>`; `modelos.test.ts` falla si falta.
- **Tramo nuevo:** vuelve a dibujar la torre de su tecnología, que tiene una planta por tramo. Lleva su entrada en `formacion.json`, una lección por tema y una línea en `EMBLEMAS` de `blender/escudos.py`; se dibuja con `-- escudo_<tramo>` (el tramo entero: `escudo_git` no encuentra `escudo_git-guardar`), o todos con `-- escudo`. **Con filtro, el guion guarda `ciudad.blend` solo con lo dibujado**: restáuralo con `git checkout -- blender/ciudad.blend`, y los `.glb` de otros escudos que salgan cambiados (cambian los bytes, no el dibujo). El escudo tiene `piso-1` a `piso-5`, que aparecen con la práctica, y `corona`, el oro, que solo llega con el examen.

**Etapa nueva:** una carpeta en `contenido/etapas/`, sin tocar código. `actividades.json` mezcla lecciones y actividades en el orden en que se recorren, y empieza por una lección: `{ "tipo": "leccion", "id": …, "titulo": … }`, con su texto en `<id>.md`. La primera se llama siempre `leccion`. Una lección no cuenta como actividad. Un reto lleva `<id>.enunciado.md`, `.pistas.md` (dos o más, separadas por una línea `---`), `.inicial.*` y `.solucion.*`, más `.pruebas.java` (Java) o `.comprobacion.*` y `.esperado.json` (SQL y MongoDB; en MongoDB la comprobación termina en `.toArray()` o en un objeto, nunca en un cursor). La app no abre si un archivo falta o está mal, y dice cuál. `ContenidoTest` exige que cada solución apruebe y que cada código inicial no.

**Las lecciones llevan hasta el reto** (lo pidió el usuario el 10-dic-2026: «no explica las lecciones que llevan a saber qué es lo que se debe codificar»):

1. **Todo lo que el reto exige se ha enseñado antes**: cada método, palabra clave y regla de la solución aparece en una lección anterior. Se comprueba leyendo `.solucion.*` línea a línea.
2. **Se sigue el roadmap de sus aplicaciones**, `java_learn` (`js/data/tabs.js`) y `Spring_learn` (`supabase/migrations/`), y se dice con `"roadmap": "Java · Constructores"`. Son de solo lectura: se toma la secuencia, y el código se adapta a la tienda y se ejecuta antes de darlo por bueno.
3. **Una lección, una idea**, seguida de las preguntas que la comprueban.
4. **Antes del reto hay un ejemplo resuelto**: un encargo parecido, con otro dominio, del enunciado al código. En Java, SQL y JPA es una lección propia («De la regla al código»); en MongoDB basta el ejemplo de la lección de documentos.
5. **Las pistas van de qué pensar a casi el código**, sin dar nunca la solución entera.

| Etapa | Roadmap que sigue |
|---|---|
| `java-producto` | Java: Fundamentos, Estructura POO, Constructores, Get y Set |
| `java-pedido` | Java: Colecciones. Excepciones no tiene sección propia allí |
| `java-contrato` | Java: Interfaces, y de Polimorfismo solo llamar a través del contrato |
| `java-cuentas` | Java: Herencia, Clases Abstractas y, de Relaciones, solo componer. `sealed`, `final` y el `switch` por tipos no están allí: comprobados con Java 25 |
| `java-pruebas` | Spring 7.1 (JUnit y AssertJ) y 7.2 (Mockito, sin `@Mock` ni `@InjectMocks`). Los retos van al revés: el alumno escribe las pruebas, y `.pruebas.java` las pasa contra un código bueno y varios con un fallo |
| `datos-producto` | Spring 0.2 y 0.3; `mongodb-prep` para los documentos |
| `datos-pedido` | Spring 0.2 (normalización, claves foráneas) y 0.3 (JOIN, agregaciones, transacciones); `mongodb-prep` para embeber y `$lookup`. Los índices están en `datos-indices` |
| `datos-indices` | Spring 0.3 (índices, muy por encima) y `mongodb-prep` (índices). `explain`, columnas compuestas y coste no están allí: medidos con PostgreSQL 16 y MongoDB 8 |
| `datos-permisos` | Spring 6.1 (BCrypt, solo la idea) y 6.3 (roles). Las tablas de roles, `grant` por columnas y la inyección no están allí: comprobadas con PostgreSQL 16. El reto usa las cuentas `tienda_web` e `informes` de `taller/postgres.sql` |
| `datos-replicas` | No está en sus aplicaciones. El retraso y el diario, medidos con dos PostgreSQL 16; la votación, con tres MongoDB 8 (la nueva primaria tardó 13 s, una sola medida). `distinct on`, `do update`, `full join`, `case` e `is distinct from` se enseñan aquí |
| `spring-entidad` | Spring 1.1, 4.1, 4.2 (solo guardar y leer) y 4.4 (solo la idea) |
| `spring-pedido` | Spring 4.3 (relaciones, LAZY y N+1), 2.2 y 2.3 (servicio e inyección por constructor) y 4.4 (transacciones y proxy). La resta con condición no está allí |
| `spring-api` | Spring 2.1 a 2.4 (contenedor), 3.1 a 3.4 (controladores, capas, DTO y errores) y módulo 5 (validación). Las tres capas completas y los perfiles no entran |
| `spring-acceso` | Spring 6.1 a 6.4 (filtros, JWT, roles, CORS y CSRF). **La imagen no lleva Spring Security** (no estaba en el equipo): su configuración se enseña para leerla, y los retos escriben a mano el token y el filtro |
| `spring-operar` | Spring 7.3 (MockMvc), 7.4 (Testcontainers, solo para leer) y módulo 8 (configuración, Docker, Actuator y despliegue). La imagen por capas, el usuario y el aviso de parada se probaron con una aplicación mínima; Testcontainers, Actuator y Flyway no se han ejecutado |
| `arquitectura-peticion` | Spring 0.4 |
| `arquitectura-caida` | No está en sus aplicaciones: sigue la lección «Cuando cae la base de datos» del atlas (`bd`). Comprobada con dos servidores PostgreSQL 16 |
| `arquitectura-cache` | No está en sus aplicaciones: sigue la lección «Qué hace una caché» del atlas (`cache`). El reto es de Java: lecturas, caducidad e hilos, contados de verdad |
| `arquitectura-amenazas` | No está en sus aplicaciones: sigue el curso de Seguridad del atlas (`stride`, `secreto` y `lateral`) |
| `arquitectura-operar` | No está en sus aplicaciones: sigue las lecciones `pico`, `slo` y `k8s` del atlas, y cierra con la decisión escrita (ADR). Las cifras son cuentas, no medidas |

**Puestos** (lo pidió el usuario el 23-dic-2026: la ruta según lo que piden las ofertas y a qué puestos aplicar). `#/empleo` cruza dos archivos: `contenido/mercado.json`, el recuento, que escribe `node herramientas/mercado.mjs`; y `contenido/puestos.json`, los puestos, qué buscar y los pasos **en el orden en que se aprenden**. Las ofertas deciden qué pasos entran: los que pide al menos una de cada cinco (`dominio/empleo.ts`). **Un camino nuevo se añade a `pasos`**, y deja de salir solo en «aquí aún no se enseña».

- **La fuente es la API pública de Get on Board**, que admite el uso sin clave (sección 7.1 de sus condiciones): citar y enlazar la fuente, no revender los datos, no cobrar a quien busca empleo y refrescar cada 24 horas los datos suyos que se muestren. Aquí solo hay un recuento propio con su fecha. **Si la app se publica o se cobra, vuelve a leer esa sección.**
- **«Buscar vacantes»** (lo pidió el usuario el 24-dic-2026) pregunta a esa misma API desde el navegador, solo al pulsar (`borde/ofertas.ts`; las reglas, en `dominio/vacantes.ts`). No guarda nada. Busca **todas** las palabras: «Desarrollador Java Junior» da cero. Por eso cada puesto tiene una `consulta` corta en `puestos.json`, aparte de los textos para LinkedIn. Salen primero las de entrada y después las remotas.
- **LinkedIn no se lee ni se enlaza**: sus condiciones prohíben el scraping y los enlaces a páginas interiores. La pantalla da textos para buscar a mano.
- El recuento busca palabras: no distingue lo imprescindible de lo que se valora. Con 20 ofertas, una mueve 5 puntos.

**La animación va dentro del aprendizaje**, no solo en la ciudad (lo pidió el usuario el 10-dic-2026). En el texto de una lección, una línea `{{paso 2}}` pone ahí ese paso de la pieza, con su texto y el botón «Ver este paso». **La animación solo se dibuja al pulsarlo** (también lo pidió el usuario): no la lances con el desplazamiento ni al cargar. Entre todas las lecciones de la etapa tienen que salir todos los pasos, una vez y en orden, o la app no abre. Una pregunta de etapa con `"paso": 2` ofrece ese mismo botón al responder; ponlo solo si la animación explica la respuesta. Cada etapa nueva trae su pieza.

**Pregunta de banco nueva:** una entrada en `preguntas` con un `tema` declarado en el mismo archivo. No cuenta para completar una etapa. Cada tema enlaza su documentación oficial en `doc`.

**Repaso y simulacro:** no se guarda ninguna lista de repaso; sale de los intentos (`repaso.ts`). Los conceptos se separan por ruta (`java/polimorfismo` no es `datos/polimorfismo`). Solo se guarda el simulacro en curso, para seguir tras recargar.

**Edificio de la ciudad para una etapa** (en el código se llama pieza; la app funciona sin ella y levanta el edificio común, pero toda etapa nueva debe traerla). El tema lo pidió el usuario el 10-dic-2026: **una ciudad futurista que va construyendo edificios tecnológicos, hecha en Blender**. Antes era una fábrica. Cada edificio tiene a pie de calle el laboratorio donde se explica el concepto y, encima, **una planta por paso**: al acabar cada paso, un dron deja la suya, y la última trae la corona. De eso se encarga `Pieza.paso`, no cada edificio. Es de noche: cristal, casco blanco y luz dorada, con un color por ruta y sin cian ni magenta, que el usuario descartó.

1. Una función en `blender/ciudad.py` y su línea en `PIEZAS`. Empieza con `edificio(p, ruta, pasos)`, graba `levantar`, `paso-1`… y termina con `reposo`. La maquinaria no pasa de 2,9 m de alto: ahí empiezan las plantas. Frente a −Y, origen en el suelo, 8 × 6 de planta, menos de 5 s por paso (WCAG 2.2.2; la entrega de la planta añade medio segundo) y unos 7.500 triángulos como mucho.
2. `blender --background --python blender/ciudad.py` desde `integral/`. Reescribe todos los `.glb` y `ciudad.blend`: **lo que retoques a mano en el `.blend` se pierde**; el cambio va en el guion. Con `-- <función>` al final dibuja solo esa, en unos segundos.
3. `pieza.json` en la carpeta de la etapa: un texto por paso, rótulos por nombre de nodo (`r-…`), lo que se cede y la documentación oficial. `modelos.test.ts` falla si un paso o un rótulo no existe en el modelo. Con la web ya encendida, guarda de nuevo `web/src/borde/modelos.ts` o reiníciala: Vite no siempre ve un `.glb` nuevo y enseña el edificio común.

**La ciudad se construye con lo que se estudia** (lo pidió el usuario el 24-dic-2026: que «se adapte a las tecnologías que se van aprendiendo» y «según lo que seleccione para estudiar»). En la portada, «Estudiar» elige una tecnología y se guarda en `integral:estudio`. `#/ciudad` enseña una torre por tecnología elegida **o ya empezada**, para que nada construido desaparezca (`dominio/estudio.ts`). Cada escudo es una planta, el tramo que se practica lleva andamio y la corona llega con todos. Al fondo van los edificios abiertos de la tienda, que así no tapan las torres, y al final un solar para añadir otra. Sin torre elegida solo se ve ese solar.

- Cada torre se reconoce por su forma, no por un logotipo: `contenido/formacion/<id>/torre.glb`, con `piso-1`…, `corona`, `andamio` y `boceto`. Las reglas están en `dominio/ciudad.ts`.
- En estrecho no hay rótulos sobre la escena: se pisaban, y los nombres están en la lista de debajo.

**El mapa es un camino** (lo pidió el usuario el 11-dic-2026): las etapas van en orden a lo largo de una calzada, y al otro lado el edificio de cada una **mide el progreso**: gana plantas según lo que llevas hecho y recibe la corona al completarla. Desbloquear no construye nada: sin actividades hechas solo se ve el solar a trazos. Los escudos de la formación siguen la misma regla. `ObjetoCercano` solo dibuja lo que está en pantalla: el navegador no admite veinte escenas 3D a la vez.

**El constructor** (lo pidió el usuario el 11-dic-2026): un robot que anda por la calzada de cada camino y reacciona a lo que haces. Al abrir el camino aparece en la parada anterior, anda hasta la que toca y construye; si acabas de fallar (en los últimos diez minutos) se cae en esa parada y te anima; si acabas de terminar una, la celebra y anda a la siguiente. Junto al resultado de una pregunta, un reto o un examen hace lo mismo. Las reglas y las frases están en `dominio/personaje.ts`; la vista, en `vista/Constructor.tsx`.

- **Los gestos son clips de `ciudad/personaje.glb`**: `andar`, `construir`, `caerse`, `celebrar` y `reposo`. Se reproducen una vez y se quedan en el último fotograma. `DURACION` dice cuánto espera la web a cada uno: si cambias un clip en `blender/personaje.py`, cambia su duración ahí (`modelos.test.ts` comprueba que estén todos).
- **Anda por la calzada** (lo pidió el usuario el 11-dic-2026): `dominio/calzada.ts` guarda la curva de cada tramo, que `Parada` dibuja y el constructor recorre (en espejo en las pares), y reparte el paso a la misma distancia para que no corra en las rectas. La vista la anima con la Web Animations API durante `DURACION.andar`. Si cambias la forma de la calzada, cámbiala ahí: un solo sitio para las dos cosas. Con movimiento reducido aparece ya en su sitio.
- Las frases no culpan ni prometen: el ánimo dice qué hacer ahora y la felicitación nombra lo terminado.

**Acceso para revisar** (lo pidió el usuario el 11-dic-2026): el sol de la escena «Ciudad» lleva dentro un campo; con el código 1998 se abren todas las etapas y todos los exámenes en ese navegador (`dominio/acceso.ts`). El sol es `contenido/ciudad/sol.glb`, y la página manda en su sitio y su tamaño: la escena lo dibuja debajo del elemento `.sol`. Solo quita los requisitos: no marca nada como hecho. No es una protección, el código viaja con la web.

**La intro** (la pidió el usuario el 22-dic-2026): un vídeo de 24 s hecho en Blender. La ciudad vive en paz, un sismo la destruye, solo queda en pie el atlas, de cuya mesa salen los planos de la arquitectura, y el constructor levanta el primer edificio. Termina en «Ayúdanos a restaurar la ciudad mientras aprendes fundamentos de desarrollo». Sale la primera vez que se abre la portada (`integral:intro` en `localStorage`), se puede pausar y saltar, y se vuelve a ver en `#/intro`. Con movimiento reducido, o si el vídeo no carga, la historia se lee sobre la última imagen.

- El guion es `blender/intro.py`, aparte de `ciudad.py`: `-- montar` arma la escena desde los `.glb` y la guarda en `intro.blend`; `-- dibujar 1 576` saca los fotogramas (unos 4 s cada uno, y sigue donde se quedó); `-- video` los une en `contenido/ciudad/intro.mp4` y deja el último en `intro.jpg`. Los fotogramas de `blender/intro/` se pueden borrar después. **Si cambias la escena, borra antes los fotogramas**: los que existen no se repiten.
- Los textos no van en el vídeo: están en `web/src/dominio/intro.ts`, con el segundo en que sale cada uno. Si mueves una escena, mueve su texto.
- La luz cae en dos bajones lentos. No pongas parpadeos: más de tres por segundo pueden provocar convulsiones (WCAG 2.3.1).

**Sin XP** (lo pidió el usuario el 22-dic-2026): el progreso son actividades hechas, plantas y escudos. No lo vuelvas a añadir. El atlas lleva el suyo, y `web/atlas.vestido.html` lo oculta al servirlo dentro de Integral.

**Se entiende sin explicaciones** (lo pidió el usuario el 24-dic-2026: «la mejor UX y UI es la que no necesita explicación»). Antes de añadir un texto o una caja, prueba a quitarla:

- **Una sola acción principal por pantalla**: un único `.boton` lleno, en la franja `.hoy` de arriba. Lo demás, `.suave` o un enlace.
- **Se abre solo lo que toca.** Tramos, etapas cerradas y pasos de un puesto van en `<details>`, con el título y cuánto llevas a la vista.
- **Un puesto cada vez**, con su dirección (`#/empleo/<id>`). Las tecnologías se agrupan en la portada por `"grupo"` en `formacion.json`, y su `resumen` cabe en una línea.
- **Ni párrafos que expliquen la pantalla ni datos repetidos**: el título y el botón dicen qué hace cada cosa.
- El bocadillo del constructor sale del lado contrario a la tarjeta; en estrecho, encima del camino.

**Letra y colores para sesiones largas** (lo pidió el usuario el 22-dic-2026): Atkinson Hyperlegible Next a 17 px e interlineado 1,65; JetBrains Mono para el código. Ni blanco ni negro puros, y texto con un contraste de 9 a 12:1; nada baja de 4,5:1. Los colores están en las variables de `web/src/estilo.css` y, para el atlas incrustado, en `web/atlas.vestido.html`: cámbialos en los dos.

**No cambies los ids** de etapas, actividades ni preguntas de banco: el progreso guardado los usa.

## Una unidad está terminada cuando

1. Su prueba falló antes y pasa ahora.
2. Los controles pasan.
3. Se probó en la app real, si se ve en pantalla.
4. Queda dicho qué se hizo, por qué, cómo se comprobó y qué quedó sin comprobar.

Commits pequeños, con el porqué, el cambio y la prueba. Se hacen cuando el usuario lo pide, como en el resto del repositorio.
