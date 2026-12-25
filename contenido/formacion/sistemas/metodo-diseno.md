«Diseña Twitter». Tienes 45 minutos, y no hay una respuesta correcta. Miran **cómo decides**: qué preguntas, qué cuentas haces y qué precio reconoces.

Un error habitual es empezar a dibujar cajas en el primer minuto.

## Un orden que funciona

| Paso | Minutos | Sale de ahí |
|---|---|---|
| 1. Preguntar | 5 | Qué hace, para cuántos y qué queda fuera |
| 2. Contar | 5 | Peticiones por segundo y espacio |
| 3. API y datos | 5 | Dos o tres llamadas y sus tablas |
| 4. Dibujo sencillo | 5 | Algo que ya funciona, sin adornos |
| 5. Lo difícil | 15 | La parte propia de este problema |
| 6. Qué se rompe | 10 | Un servidor caído, un pico, un dato repetido |

En el paso 5 está la nota. En un acortador es crear códigos sin repetir; en un muro, repartir publicaciones; en un chat, el orden.

## Contar sin calculadora

Un día tiene 86.400 segundos. Redondea a **100.000**.

Un acortador con 100 millones de enlaces nuevos al mes, y 100 lecturas por cada uno:

```text
escrituras: 100 millones / 30 días / 100.000 s ≈ 33 por segundo
lecturas:   33 × 100 ≈ 3.300 por segundo, y en el pico quizá el triple
espacio:    100 millones × 12 meses × 5 años × 500 bytes = 3 TB
```

La cuenta sirve para **decidir**. Con 33 escrituras por segundo, una sola base de datos basta. Tres mil lecturas de lo mismo piden una caché. Si el número no cambia ninguna decisión, no lo calcules.

## Frases que ayudan

- «Supongo que… ¿te parece bien?»
- «Empiezo por lo simple y luego vemos dónde se rompe.»
- «Elijo esto. Pierdo aquello, y lo acepto porque…»
- «Aquí no estoy seguro. Lo comprobaría midiendo…»

Si el entrevistador insiste en un punto, sigue por ahí: te está diciendo qué quiere oír.

**Qué cedes:** al fijar los tiempos dejas cosas sin contar. Dilo: «dejo fuera las analíticas; si sobra tiempo, vuelvo».

**En la entrevista:** practícalo **en voz alta** y con reloj. Saberlo y contarlo son dos cosas distintas.
