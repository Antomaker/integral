Una clase abstracta es una madre **a medias**: escribe lo común y deja huecos que cada hija está obligada a rellenar.

```java
abstract class Figura {
    private final String nombre;                 // puede tener atributos
    Figura(String nombre) { this.nombre = nombre; }

    abstract double area();                      // hueco: sin cuerpo

    String ficha() {                             // método normal que usa el hueco
        return nombre + ": " + area();
    }
}

class Cuadrado extends Figura {
    private final double lado;
    Cuadrado(double lado) { super("cuadrado"); this.lado = lado; }
    @Override double area() { return lado * lado; }
}

System.out.println(new Cuadrado(3).ficha());     // cuadrado: 9.0
```

- **No se puede instanciar**: `new Figura("x")` no compila.
- Mezcla métodos con cuerpo y métodos `abstract`.
- Si una hija no rellena todos los huecos, tiene que declararse `abstract` también.

`ficha()` fija el orden y deja un paso a las hijas. Ese truco tiene nombre: **Template Method**.

## ¿Abstracta o interfaz?

La clase abstracta puede guardar **estado** (atributos de cada objeto). La interfaz, no: sus campos son constantes. Si las hijas comparten datos, abstracta; si solo comparten un contrato, interfaz.

Abstraer, en general, es eso: quedarte con lo que importa y callar el resto.

**Qué cedes:** la hija gasta su único `extends`.
