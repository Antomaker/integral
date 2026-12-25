# App integral: auditoría UX/UI

**Alcance** flujo completo de la entrega 1: mapa, tres lecciones, preguntas, tres retos y la lección del atlas · **Tamaños** 375×812 y 1280×800, claro y oscuro · **Fecha** 10-dic-2026 · **Datos** progreso de prueba en un almacenamiento aparte; el tuyo no se tocó

## Resumen

| Gravedad | Cantidad |
|---|---|
| Crítico | 0 |
| Mayor | 5 |
| Accesibilidad | 5 |
| Nota | 5 |

El recorrido se completa y la base visual es sólida. Los problemas se concentran en **lo que la app te dice cuando fallas**, que es justo cuando más enseña, y en el foco del teclado.

## Estado tras las correcciones (10-dic-2026)

Los hallazgos de abajo describen la app **antes** de corregirla.

| Hallazgo | Estado | Medida nueva |
|---|---|---|
| 01 Resultado de SQL y MongoDB | Corregido | Una línea ✔/✘ por caso; 203 de 203 px visibles |
| 02 Lecciones incompletas | Corregido | Las seis preguntas tienen ya su explicación en la lección |
| 03 Explicación que no explica | Corregido | Reescrita, y ampliadas otras dos |
| 06 Nombre del editor | Corregido | «Tu código» |
| 07 Solo color | Corregido | «✓ Correcta» y «✗ Tu respuesta» |
| 08 Foco y título | Corregido | Foco en el resultado y en el título nuevo; título propio por pantalla |
| 09 Foco del editor en oscuro | Corregido | 9,09 : 1 |
| 10 Contraste del editor en oscuro | Corregido | Ningún texto por debajo de 4,5 : 1 en los tres retos |
| 12 Veredicto fuera de pantalla | Corregido de paso | La página se desplaza hasta él |
| 04, 05 Atlas incrustado | Pendiente | Exige tocar el atlas |
| 11, 13, 14, 15 Notas | Pendiente | |

## Hallazgos

### 01 · Mayor · Retos de SQL y MongoDB

**Cuando fallas, lo que hizo tu código queda fuera de la vista.**

El veredicto muestra dos bloques de JSON seguidos, primero lo esperado y después lo obtenido, en un recuadro que enseña la cuarta parte. Hay que desplazarlo y comparar a ojo. El titular además dice «una comprobación» aunque fallen varias.

```
Tabla sin ningún CHECK, respuesta del taller (55 líneas):
  recuadro: 338 px visibles de 1.228 px
  titular:  "Todavía no: una comprobación no pasa"
  real:     2 casos distintos (Precio negativo, Nombre vacío)

El reto de Java, en cambio:
  ✔ acepta el precio cero
  ✘ rechaza un precio negativo: se esperaba IllegalArgumentException…
```

**Arreglo:** que SQL devuelva una línea ✔/✘ por caso, como Java. En MongoDB, mostrar solo lo que difiere. Origen: `taller/…/veredicto/Comparador.java:23`.

### 02 · Mayor · Preguntas de las etapas Java y Datos

**Seis de las diez preguntas evalúan algo que su lección no explica.**

Quien solo siga la app tiene que adivinar, y adivinar no cuenta.

```
Término de la pregunta        veces en su lección
record                        0   → java-record
tipo de retorno / void        0   → java-constructor
UNIQUE                        0   → datos-unique
embeber / referenciar         0   → datos-juntos, datos-uno-a-pocos
16 MB                         0   → datos-limite
```

**Arreglo:** añadir a cada lección un párrafo por concepto, o mover la pregunta a la etapa que lo enseña (embeber y referenciar ya están previstos en el capítulo 2).

### 03 · Mayor · Constructor o método

**La explicación de un fallo no responde al fallo.**

Al elegir «Debe ser siempre `private`», la respuesta es una frase que solo se entiende si acertaste.

```
"No es esa"
"Ni siquiera lleva void."
```

**Arreglo:** escribir la explicación para quien falló: «Un constructor se llama igual que la clase y no declara tipo de retorno, ni siquiera `void`». Conviene releer las diez con esa pregunta en mente.

### 04 · Mayor · Lección del atlas

**Hay dos marcadores de XP en la misma pantalla y no coinciden.**

El requisito R5 pide un solo progreso.

```
cabecera de la app:    275 XP
dentro del atlas:      Aprendiz · 0 XP
```

**Arreglo:** que el atlas oculte su cabecera cuando se abre dentro de la app. Exige un cambio pequeño en el atlas, por ejemplo una clase si la dirección trae `?incrustado`.

### 05 · Mayor · Lección del atlas en móvil

**La lección empieza en el borde inferior de la pantalla.**

Antes salen la cabecera del atlas y su índice de lecciones. Además hay tres desplazamientos, uno dentro de otro: página, marco e índice.

```
inicio de la escena:  300 px (marco) + 497 px = 797 de 812 px
marco 666 px de alto; contenido del atlas 1.987 px
```

**Arreglo:** el mismo modo incrustado de 04, ocultando también el índice.

### 06 · Accesibilidad · WCAG 4.1.2 · Retos

**El editor de código no tiene nombre para un lector de pantalla.**

El código pone `aria-label="Tu código"`, pero el componente lo deja en el contenedor y no en el campo.

```
.cm-content   role="textbox"   aria-label=null
```

**Arreglo:** pasarlo con `EditorView.contentAttributes`. Origen: `web/src/vista/VistaReto.tsx:40`.

### 07 · Accesibilidad · WCAG 1.4.1 · Preguntas

**La opción correcta y la fallada solo se distinguen por el color del borde.**

```
elegida:   class="mal"    aria-label=null   sin icono ni texto
correcta:  class="bien"   aria-label=null   sin icono ni texto
```

**Arreglo:** añadir ✓ «Correcta» y ✗ «Tu respuesta» dentro de cada opción. Origen: `web/src/vista/VistaPregunta.tsx:42`.

### 08 · Accesibilidad · WCAG 2.4.3 y 2.4.2 · Toda la app

**Con teclado, el foco se pierde al responder y se salta la pregunta al avanzar.**

```
responder con Enter      → foco en BODY
«Siguiente» con Enter    → foco en "Siguiente: Qué da un record",
                           al final de una pregunta que aún no has leído
título de la pestaña     → "Integral" en todas las pantallas medidas
```

**Arreglo:** al responder, llevar el foco al resultado; al cambiar de paso, al `h1`. Poner el nombre del paso en `document.title`.

### 09 · Accesibilidad · WCAG 1.4.11 · Editor en oscuro

**No se ve si el editor tiene el foco.**

```
outline: 1px dotted rgb(33, 33, 33)   fondo: rgb(22, 18, 13)
1,16 : 1        se exige ≥ 3 : 1
```

**Arreglo:** `.cm-editor.cm-focused { outline: 2px solid var(--oro) }`. El oro sobre ese fondo ya cumple en el resto de la app.

### 10 · Accesibilidad · WCAG 1.4.3 · Editor en oscuro

**Los nombres de variables y los números de línea quedan por debajo del mínimo.**

```
números de línea               3,86 : 1
variables                      4,38 : 1
variables en la línea activa   4,10 : 1      se exige ≥ 4,5 : 1
```

**Arreglo:** aclarar esos dos colores en el tema oscuro.

### 11 · Nota · Cabecera

**La copia de seguridad está escondida bajo «275 XP».** El progreso vive en un solo navegador, y nada en ese rótulo dice que ahí se guarda. **Arreglo:** nombrarlo «Mi progreso · 275 XP» y recordar la copia al completar una etapa.

### 12 · Nota · Retos en móvil

**El veredicto puede salir fuera de la pantalla sin aviso.** Con el botón al borde inferior, el resultado aparece a 826 px en una ventana de 812 y la página no se mueve. Es el peor caso; con el botón más arriba, se ve. **Arreglo:** el foco de 08 lo resuelve también.

### 13 · Nota · Retos

**«Empezar de nuevo» borra tu código sin preguntar.** Está junto a «Probar mi código» y también elimina el borrador guardado. Ctrl+Z lo recuperó en 3 de 4 intentos; tras recargar, la copia ya no está.

```
intento 1 (recién escrito, reinicio y Ctrl+Z seguidos)  ✗
intento 2 (2 s de pausa)                                 ✓
intento 3 (recién escrito, 1,2 s antes de Ctrl+Z)        ✓
intento 4 (2 s de pausa)                                 ✓
```

**Arreglo:** tras pulsarlo, ofrecer «Deshacer» en el mismo sitio.

### 14 · Nota · Mapa

**Se ve más lo que falta que lo que hay.** De 19 casillas, 16 dicen «en preparación»; en el móvil el mapa ocupa unas tres pantallas. **Arreglo:** plegar los capítulos 2 a 5 en una línea cada uno.

### 15 · Nota · Textos

- «Elige una opción y di **cuánto la sabes**» y «¿**Cuánto lo sabes**?» suenan raro. Mejor: «¿Qué tan seguro estás?» o «¿Lo sabes o lo supones?».
- «Esta etapa sigue cerrada. El mapa te dice qué terminar antes»: la app ya sabe qué falta. Debería decirlo y enlazarlo, como pide R1.
- Los enunciados hablan de «el taller», y ninguna pantalla explica qué es hasta que falla.

## Qué funciona

- **Contraste:** ningún fallo fuera del editor oscuro en las pantallas medidas, en claro y en oscuro.
- **Foco visible** en los botones: 2 px y 4,7 : 1.
- **Tamaño táctil:** ningún control por debajo de 24 px, salvo un enlace dentro de una frase, que está exento.
- **Sin desplazamiento horizontal** a 375 px, y un solo `h1` por pantalla sin saltos de nivel.
- **Sistema visual coherente:** 5 tamaños de letra, 2 radios y 4 colores de texto en la pantalla de pregunta.
- **El teclado no queda atrapado** en el editor: Tab sale de él.
- **Los errores de ejecución son claros:** Java, PostgreSQL y MongoDB señalan el punto del fallo. Los mensajes llegan en inglés.

## Por dónde empezar

Orden por impacto entre esfuerzo.

| | Acción | Por qué |
|---|---|---|
| 1 | Foco y título al responder y avanzar (08, 12) | Pocas líneas; arregla teclado, lector y móvil |
| 2 | Editor: nombre, foco y colores (06, 09, 10) | Un solo archivo y unas reglas de CSS |
| 3 | ✓ y ✗ en las opciones, y textos (07, 03, 15) | Cambios pequeños en el momento que más enseña |
| 4 | Resultado por casos en SQL y MongoDB (01) | Cambia el taller; es la mayor mejora pedagógica |
| 5 | Completar las lecciones (02) | Es escribir, no programar |
| 6 | Modo incrustado del atlas (04, 05) | Toca el atlas, que tiene sus propias reglas y publicación |

## Método y límites

Medido en el DOM, los estilos calculados y la respuesta del taller. Los hallazgos de accesibilidad citan WCAG 2.2. Los demás se apoyan en heurísticas de uso, y la gravedad y el orden son criterio propio.

- Las respuestas de fallo de 01 vienen del taller real. Las medidas en pantalla usan una respuesta con esos mismos casos, simulada en el navegador.
- 55 líneas es la cuenta en pantalla con ese formato; el taller agrupa llaves y ocupa algo menos.
- **Sin probar:** lector de pantalla de principio a fin, ampliación al 200 % y 400 %, contraste alto de Windows, pantalla táctil real y el interior del atlas más allá de su lección incrustada.
- No ha pasado por personas que estén aprendiendo: nada de esto dice si se aprende mejor.
