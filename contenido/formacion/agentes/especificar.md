«Hazme la tienda» casi nunca sale bien. Hay cien decisiones sin tomar, y el agente las toma por ti sin avisar.

El **desarrollo guiado por especificación** (SDD) las escribe antes:

1. **Qué:** la función y cómo se sabrá que está bien.
2. **Cómo:** archivos, datos y enfoque.
3. **Tareas:** pasos pequeños que se comprueban uno a uno.
4. **Hacer** una tarea.
5. **Comprobar** contra el punto 1. Si falla, se corrige y se sigue.

## Una especificación corta

```markdown
# Cancelar un pedido

El cliente cancela su pedido mientras no se haya enviado.

## Se acepta si
- Un pedido «preparando» pasa a «cancelado» y devuelve las existencias
- Uno «enviado» responde 409 y no cambia
- El pedido de otro cliente responde 404
- Cancelar dos veces no devuelve las existencias dos veces

## Fuera
- Devolver el dinero
```

Cada línea de «Se acepta si» se convierte en una prueba. Y «Fuera» evita que construya de más.

Si aún no lo tienes claro, dale la vuelta: «Hazme preguntas hasta que puedas escribir la especificación». Después abre una sesión nueva para construirla, con el contexto limpio.

## Trocear

Una tarea está bien cortada si puedes revisar su cambio de una sentada y comprobarla sola. Haz un commit por tarea.

## Cuándo sobra

Para corregir un texto o un fallo evidente, el encargo de la lección «Pedir bien» basta.

**Qué cedes:** otro documento que mantener. Si el código cambia y la especificación no, engaña al siguiente que la lea, sea persona o agente. Decide si la actualizas o la borras al terminar.

**En la entrevista:** «¿Cómo evitas que el agente construya otra cosa?» «Escribo criterios de aceptación antes, los convierto en pruebas y reviso tarea a tarea».
