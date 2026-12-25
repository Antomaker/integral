Con `new Carta()` la carta nace vacía y alguien tiene que acordarse de rellenarla. Un **constructor** obliga a entregar los datos en el momento de crearla.

```java
class Carta {
    String destinatario;
    int hojas;

    Carta(String destinatario, int hojas) {
        this.destinatario = destinatario;
        this.hojas = hojas;
    }
}

Carta una = new Carta("Ana", 2);
Carta mal = new Carta();        // ya no compila
```

Se reconoce por dos cosas: **se llama igual que la clase** y **no declara qué devuelve**, ni siquiera `void`. Con `void Carta(…)` tendrías un método cualquiera.

{{paso 1}}

## `this`: el campo, no el parámetro

Dentro del constructor hay dos `hojas`: la que llega y la del objeto.

- `hojas` es la que llega.
- `this.hojas` es la del objeto que se está creando.

Por eso `this.hojas = hojas` se lee «guarda en mi campo lo que me han dado». Si olvidas `this`, el parámetro se asigna a sí mismo y el campo se queda vacío, sin ningún error.

{{paso 2}}

## Si no escribes ninguno

Java pone un constructor sin parámetros que no hace nada. En cuanto escribes uno tuyo, ese regalo desaparece. Lo volverás a encontrar en Spring: Hibernate necesita uno vacío.

## Lo que cedes

Quien cree una carta tiene que tener ya todos los datos. Es justo lo que buscas con un producto, y un estorbo si los datos llegan poco a poco.
