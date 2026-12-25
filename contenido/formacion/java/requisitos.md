Antes del código hay un párrafo de alguien que no programa. Analizar es convertirlo en clases.

> «Necesito registrar cada préstamo con el número del libro, el nombre del lector, la fecha en que se lo lleva y la de devolución. Un lector no puede tener más de tres.»

## Leer con lápiz

1. **Sustantivos con vida propia** → clases: préstamo, libro, lector.
2. **Sustantivos que describen a otro** → atributos: nombre, fecha.
3. **Verbos** → métodos: registrar, devolver.
4. **Frases con «no puede», «siempre», «como máximo»** → reglas que el código debe impedir.

```java
class Prestamo {
    int numLibro;
    String lector;
    LocalDate fechaPrestamo;
    LocalDate fechaDevolucion;
}
```

Elige el tipo por lo que **significa** el dato: una fecha es `LocalDate`, no `String`. Un teléfono es texto, porque nadie suma teléfonos.

## Dos clases de requisito

- **Funcional**: lo que hace. «Registrar un préstamo».
- **No funcional**: cómo de bien lo hace. «En menos de un segundo», «solo el personal».

Los segundos casi nunca los dicen. Pregúntalos: son los que más caro sale descubrir tarde.

**Qué cedes:** tiempo antes de escribir nada. Y el párrafo siempre está incompleto, así que tu primer diagrama es una **pregunta** para el cliente, no una respuesta.
