# App integral para aprender tecnologías: requisitos y arquitectura

10-dic-2026. La entrega 1 está construida; cómo se arranca y se comprueba está en [CLAUDE.md](CLAUDE.md). «Integral» es un nombre provisional. Las reglas de código están en [CLAUDE.md](CLAUDE.md).

## 1. Propuesta

**Para qué sirve:** preparar entrevistas técnicas y conseguir trabajo (lo dijo el usuario el 22-dic-2026). Lo que no acerque a eso no entra. De ahí salen la línea «En la entrevista» de las lecciones nuevas, los simulacros con tiempo y la pantalla de puestos (R14).

Una sola app donde **el mismo caso, una tienda en línea, se construye cuatro veces**: en Java, en SQL y MongoDB, en Spring Boot y en el atlas de arquitectura. Hoy cada proyecto enseña lo suyo y ninguno enlaza con los demás; ese hilo es la razón para unirlos.

- **Arquitectura:** una web estática, el contenido en archivos y un «taller» local en Spring Boot que compila y ejecuta tu código.
- **Empezar por:** una porción pequeña que cruce los cuatro temas, no por migrar todo el contenido.
- **Lo que se cede:** al principio no hay cuentas, ranking ni versión en la nube, y el taller necesita Docker encendido.

## 2. Qué hay hoy

| Proyecto | Tecnología | Contenido medido | Lo mejor | Lo que no sirve tal cual |
|---|---|---|---|---|
| `java_learn` | HTML y JS sin compilar, Supabase | 16 secciones, 289 preguntas en 4 bancos, 15 ejercicios, 7 proyectos guiados, 4 tutoriales, diseñador UML, 2 juegos | Cantidad de contenido y el lector de Java a UML | Las lecciones son HTML dentro de JS; los ejercicios comparan texto |
| `Spring_learn` | Next.js 14, TypeScript, Supabase | 9 módulos, 36 lecciones, 31 retos, 103 preguntas | Prerrequisitos entre módulos, lecciones en Markdown con fuente oficial, SQL ejecutado de verdad | El contenido vive en migraciones SQL: corregir una errata exige otra migración |
| `mongodb-prep` | Un HTML sin dependencias | 95 preguntas, 68 conceptos, 7 dominios | Repaso espaciado por concepto, confianza declarada y la «trampa» de cada pregunta | No tiene lecciones ni ejecuta consultas; 35 preguntas están sin verificar |
| `atlas` | JS clásico y Three.js | 10 lecciones, 10 misiones, «La obra» | Se aprende decidiendo y cada opción enseña su coste | Comparte ámbito global: no conviene trocearlo |

### Hallazgos que condicionan el diseño

1. **Los retos de código no comprueban código.** Los 14 de Spring buscan patrones de texto. Probé las reglas del reto `/yo` con dos líneas comentadas que no son un programa y las aceptan. Es la carencia principal: se puede «aprobar» sin saber programar.
2. **La posición delata la respuesta.** La correcta es la segunda o la tercera opción en 115 de 125 preguntas del examen de Java, 68 de 72 del primer juego y unas 100 de 103 de Spring. Las pantallas de Java y Spring que revisé muestran las opciones en orden fijo; solo Mongo las baraja.
3. **Las preguntas de Spring no explican el fallo.** Ninguna de las 103 tiene explicación. Las de Java y Mongo sí.
4. **No hay puentes.** Las lecciones de Spring no mencionan MongoDB, y el contenido de Java no menciona Spring Boot.
5. **Hay repetición.** Unas 30 de las 289 preguntas de Java son casi iguales a otra (estimación por palabras compartidas).
6. **Hay cuatro progresos distintos**, con XP y reglas propias que no se pueden sumar.

## 3. Requisitos

**Supuesto de partida:** la usas tú, en tu equipo. Si también la usarán tus estudiantes, cambian los puntos marcados con ◆.

### Qué debe hacer

| # | Requisito | Se cumple cuando | Prioridad |
|---|---|---|---|
| R1 | Un mapa único con cuatro rutas (Java, Datos, Spring, Arquitectura) y prerrequisitos entre ellas | Un nodo bloqueado dice qué falta y lleva hasta allí | Imprescindible |
| R2 | Ejecutar Java de verdad | Un programa que no compila nunca aprueba y se ve el error del compilador | Imprescindible |
| R3 | Ejecutar SQL y MongoDB de verdad | El reto compara datos resultantes, no el texto de la consulta | Imprescindible |
| R4 | Un solo motor de preguntas con repaso por concepto, confianza y trampa | Un acierto adivinado vuelve al repaso; las opciones salen barajadas | Imprescindible |
| R5 | Un solo progreso | Repetir una actividad no la cuenta dos veces; se exporta e importa en un archivo | Imprescindible |
| R6 | El atlas dentro de la app | Terminar una lección del atlas se refleja en el mapa | Imprescindible |
| R7 | El hilo de la tienda | Cada etapa usa el mismo dominio: producto, cliente, pedido | Imprescindible |
| R8 | Retos de Spring con pruebas reales | El reto pasa pruebas HTTP contra tu controlador | Segunda etapa |
| R9 | Simulacros cronometrados (MongoDB, Java) | Resultado por dominio y trampas al repaso | Segunda etapa |
| R10 | Diseñador UML | Pegar el Java del reto genera su diagrama | Segunda etapa |
| R12 | Una ciudad futurista en 3D, hecha en Blender, que crece con el progreso | Cada tecnología que se elige estudiar es una torre con su forma, y cada escudo le levanta una planta. Terminar una etapa de la tienda levanta su edificio tecnológico; cada edificio explica con una animación por pasos cómo funciona esa tecnología, qué se cede y dónde está la documentación oficial | Pedida el 10-dic-2026, primero como fábrica y el mismo día como ciudad. El 24-dic-2026 pidió que se adaptara a las tecnologías que elige estudiar |
| R13 | Un camino por tecnología (Java, Spring Boot, React, Three.js, MongoDB, Git, Docker, Diseño de sistemas, Agentes de IA y Scraping) que se elige al entrar, con escudos 3D como microcertificaciones; la tienda pasa a ser el desafío final | Un tramo practicado abre su examen; con 8 de cada 10 se gana el escudo; una etapa de la tienda pide los escudos que usa | Pedida el 11-dic-2026 |
| R14 | Qué aprender para cada puesto, según ofertas de empleo reales | Cada puesto enseña qué piden las ofertas, en qué orden aprenderlo, lo que llevas hecho, lo que Integral aún no enseña y qué buscar en LinkedIn; se ven la fuente, la fecha y el número de ofertas | Imprescindible |
| R16 | Buscar vacantes abiertas desde cada puesto | Solo consulta al pulsar el botón; si hay coincidencias, cada una dice en qué dominio se aplica y lo enlaza; si no las hay o la fuente no contesta, lo dice | Pedida el 24-dic-2026 |
| R15 | Caminos de Three.js (de los fundamentos a R3F, que se apoya en el de React) y trabajo con agentes | Como en R13 | Hechos el 23-dic-2026 |
| R11 ◆ | Cuentas, panel del profesor, ranking | Cada estudiante ve solo lo suyo | Solo si hay estudiantes |

### Cómo debe comportarse

| Atributo | Objetivo propuesto |
|---|---|
| Sin taller | Lecciones, preguntas, repaso y atlas funcionan con Docker apagado |
| Rapidez | Veredicto de un reto de Java en menos de 5 s. Medido en este equipo: 1,8 a 1,9 s (2,6 s la primera vez) |
| Seguridad | El código del reto corre sin red, con límite de memoria, CPU y tiempo |
| Confianza del contenido | Cada pregunta dice su fuente y si está verificada |
| Mantenimiento | Añadir una lección o pregunta es añadir un archivo, sin tocar la app |
| Aspecto | Español, letra y paleta para sesiones largas, en claro y oscuro, usable a 375 px |

### Fuera de la primera versión

Los dos juegos de plataformas (volverían a ser otro motor de preguntas, y la carpeta `Tiny Swords` no incluye su licencia), el contenido en inglés, las vidas que bloquean el estudio, los certificados oficiales (los escudos de R13 solo valen dentro de la app), el ranking y el paso automático del progreso antiguo.

## 4. Arquitectura

### Opciones

| Opción | Qué ganas | Qué sacrificas |
|---|---|---|
| A. Portal con enlaces a las cuatro apps | Listo en días | Siguen los cuatro progresos y los hallazgos 1 a 4 |
| B. Ampliar `Spring_learn` (Next.js y Supabase) | Cuentas, ranking y sandbox SQL ya hechos | Supabase no ejecuta Java ni MongoDB; el contenido sigue en migraciones; dependes de la nube para estudiar |
| **C. Web estática, contenido en archivos y taller local en Spring Boot** | Ejecución real de las tres tecnologías; funciona sin cuenta; el taller es un proyecto Spring propio que puedes estudiar | Docker encendido para practicar, dos lenguajes que mantener y ningún acceso multiusuario al principio |
| D. Microservicios por tecnología | Ensayas un sistema distribuido | Coste operativo sin carga que lo justifique |

**Recomiendo C.** Es la única que cumple R2 y R3 sin un servicio en la nube, y el taller se añade cuando hace falta, no antes.

### Piezas

```
 contenido/  (Markdown + JSON)
     │  se valida al construir
     ▼
 web/  (React + TypeScript + Vite) ── mapa, lecciones, repaso, progreso
     ├── /atlas/  el atlas actual, sin reescribir, en un marco
     │
     │  HTTP, solo en 127.0.0.1
     ▼
 taller/  (Spring Boot)
     ├── Java      → contenedor de un solo uso, sin red
     ├── SQL       → PostgreSQL, esquema nuevo por intento
     └── MongoDB   → base nueva por intento
```

| Decisión | Por qué | Coste |
|---|---|---|
| Vite en lugar de Next.js | Sin cuentas no hay nada que hacer en un servidor web. Se reutilizan los componentes React del árbol y del editor | Adaptar rutas y perder el acceso de Supabase ya hecho |
| Contenido en archivos | Un solo lugar por dato, con historial y revisión en git | Hay que convertir lo que hoy está en SQL, HTML y JS |
| Atlas en un marco | Son 375 KB que ya funcionan con sus pruebas. Al compartir origen, la web puede leer su progreso | Dos estilos de código y estilos compartidos a mano |
| Progreso en el navegador, exportable | Cero infraestructura | Cambiar de equipo exige exportar |
| Three.js para la ciudad | Dibuja los modelos de Blender con sus animaciones. Solo se descarga al abrir la ciudad | Unos 660 KB de código (sin comprimir) y 16 a 730 KB por modelo |
| Spring Data JPA en la imagen de los retos | Los retos de Spring usan repositorios y transacciones de verdad, no una imitación | Unos 5 MB de bibliotecas y 80 MB de caché de clases, sin la que no cabrían en los 5 s |
| PostgreSQL y MongoDB a la vez | Comparar los dos es parte de lo que se aprende | Más memoria en uso |

El atlas conserva su carpeta, sus reglas y su publicación actual. La app lo consume y no lo bifurca.

### Forma de los datos

Es lo primero que hay que acertar, porque todo lo demás depende de ello.

```ts
type Comun = { id: string; titulo: string; conceptos: string[] };
type Reto  = Comun & { enunciado: string; inicial: string };

type Actividad =
  | Comun & { tipo: 'pregunta'; enunciado: string; correcta: string; distractores: string[];
              explicacion: string; trampa?: string; fuente: string; verificada: boolean }
  | Reto  & { tipo: 'java'; clase: string; pruebas: string }
  | Reto  & { tipo: 'sql' | 'mongo'; comprobacion: string; esperado: Json }
  | Comun & { tipo: 'atlas'; leccion: string };

type Intento = { id: string; actividad: string; fecha: string;
                 acierto: boolean; confianza?: 'seguro' | 'dude' | 'adivine' };
```

- `correcta` es un texto y no una posición, así que el sesgo del hallazgo 2 no puede repetirse.
- Solo se guardan **intentos**. Repaso y mapa se calculan a partir de ellos con funciones puras. Importar dos veces el mismo archivo no cambia nada.
- En SQL y MongoDB, tu código corre primero y después una `comprobacion` escrita por el autor del reto; se compara su resultado con `esperado`. Así se evalúa el estado en que quedan los datos y no el texto de la consulta.
- El código de cada reto vive en archivos con su extensión (`.inicial.java`, `.pruebas.java`, `.solucion.java`…). La solución nunca llega al navegador: solo la usan las pruebas.
- El taller devuelve uno de cuatro veredictos: `aprobado`, `fallo`, `no-ejecuta` o `tiempo`. Si el taller no responde, la web lo dice y **no guarda ningún intento**.

### Seguridad del taller

Ejecuta código arbitrario, aunque sea el tuyo. Escucha solo en `127.0.0.1`, rechaza peticiones cuyo origen no sea la app (otra página abierta en tu navegador podría llamarlo) y nunca ejecuta código fuera del contenedor. ◆ Para estudiantes por internet esto no basta: haría falta aislamiento más fuerte, cuotas y un alojamiento de pago.

### Vocabulario

**Ruta**: una de las cuatro áreas. **Capítulo**: tramo del camino del mapa, un momento de la tienda. **Etapa**: parada del camino, el cruce de un capítulo y una ruta. **Lección**: un paso de la etapa que se lee. **Actividad**: algo que se resuelve. **Concepto**: unidad que se repasa. **Intento**: un resultado guardado. **Taller**: el servicio que ejecuta código. **Banco**: colección de preguntas de una ruta, agrupadas por **tema**. **Repaso**: preguntas de los conceptos que vuelven a tocar. **Simulacro**: examen cronometrado de un banco. **Ciudad**: vista 3D del progreso. **Pieza**: el edificio que una etapa levanta en la ciudad, con sus **pasos** animados (cada paso añade una planta), que también se ven en la lección y al responder. **Parcela**: el solar libre de la ciudad, donde irá la próxima tecnología; también, una etapa cerrada o sin escribir. **Torre**: el edificio de una tecnología en la ciudad. **Planta**: lo que añade a la torre el escudo de un tramo. **Estudio**: las tecnologías elegidas para estudiar. **Formación**: el camino de una tecnología. **Vacante**: una oferta abierta que se consulta al momento, a diferencia de las **ofertas** ya contadas del mercado. **Tramo**: parte de ese camino que da un escudo; reúne varios temas. **Escudo**: lo que se gana al aprobar el **examen** de un tramo (10 preguntas, 8 de cada 10). Acredita lo demostrado en la app, no es un título oficial. **Desafío final**: la tienda, con sus 20 etapas. **Constructor**: el personaje que recorre el camino y reacciona a los intentos. **Intro**: el vídeo que cuenta la historia de la ciudad al abrir la app por primera vez. **Escena**: cada momento de la intro, con su texto. **Acceso**: código que abre todas las etapas para revisarlas, sin tocar el progreso. **Puesto**: un trabajo al que se aplica, con los pasos que piden sus ofertas. **Oferta**: un anuncio de empleo; de él solo se guarda qué tecnologías nombra. **Parte**: un tramo o una etapa dentro de un paso de un puesto.

## 5. Ruta de aprendizaje

| Capítulo | Java | Datos | Spring | Arquitectura |
|---|---|---|---|---|
| 1. Modelar un producto | Clases, encapsulación | Tabla frente a documento | El producto como `@Entity` | Cómo viaja una petición |
| 2. Guardar pedidos | Colecciones, excepciones | Claves y JOIN; embeber o referenciar | JPA, transacciones | Cuando cae la base de datos |
| 3. Publicar la API | Interfaces | Índices | IoC, REST, DTO, validación | Caché |
| 4. Protegerla | Herencia, clases abstractas y `sealed` | Usuarios y roles | Filtros, JWT; Spring Security solo para leer | STRIDE, Clave filtrada, Movimiento lateral |
| 5. Operarla | Pruebas | Réplicas | Testing, Docker, Actuator | Picos, SLO, Docker o Kubernetes |

**Contenido que falta escribir:** Spring Data MongoDB, y ejecutar Spring Security, Actuator, Flyway y Testcontainers en los retos. Sus bibliotecas no están en la imagen y hay que descargarlas.

## 6. Plan por entregas

| Entrega | Contenido | Está lista cuando |
|---|---|---|
| **1. Porción completa** (hecha el 10-dic-2026) | Etapa 1 con una lección, 10 preguntas y un reto real de Java, uno de SQL y uno de MongoDB; una lección del atlas; progreso único | Se completa de principio a fin, el código que no compila se rechaza, el progreso sobrevive a recargar y los controles de calidad pasan con un comando |
| **2. Preguntas** (hecha el 10-dic-2026) | 365 preguntas en cuatro bancos, todas con explicación; repaso por concepto y tres simulacros | 487 de origen = 365 convertidas + 122 en `contenido/bancos/DESCARTES.md` |
| **Ciudad** (hecha el 10-dic-2026, primero como fábrica) | Un edificio 3D animado por etapa escrita, con una planta por paso, y la vista de conjunto | Terminar una etapa levanta su pieza y cada paso enlaza con su texto |
| **3. Lecciones** (ruta completa el 11-dic-2026) | Las 20 etapas de los cinco capítulos: lecciones cortas que siguen los roadmaps de `java_learn` y `Spring_learn` hasta lo que pide cada reto, pistas graduales, retos que se ejecutan de verdad y un edificio por etapa. Qué sigue cada una y qué no se ha ejecutado está en la tabla de etapas de `CLAUDE.md`. Fuera de la ruta quedan los perfiles de Spring y Spring Data MongoDB | Ningún enlace ni prerrequisito roto |
| 4. Spring ejecutable | Retos con pruebas HTTP y Spring Data MongoDB | Los 14 retos de patrones quedan sustituidos |
| 5. Extras ◆ | UML, juegos, cuentas | Según se use |

### Riesgos

| Riesgo | Cómo se comprueba pronto |
|---|---|
| Ejecutar Java en contenedor resulta lento | Descartado: 1,8 a 1,9 s por reto de Java, y unos 3 s con Hibernate, que va dentro de la imagen porque leído desde Windows tardaba el doble |
| Docker no está encendido al estudiar | Comprobado: la app avisa, no cuenta el intento y el resto sigue |
| Versiones: tienes Java 25, las lecciones dicen 17+ y un reto usa la imagen 21 | Fijadas: Java 25 y Spring Boot 4.2, también en los contenedores. Las lecciones que se migren se ajustan a ellas |
| Migrar contenido se come el proyecto | La entrega 1 no migra nada en bloque |

Las cifras de contenido salen de contar los archivos. Los objetivos de rapidez son propuestas, no mediciones.
