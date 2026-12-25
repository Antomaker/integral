El **constructor** es lo primero que se ejecuta con `new`. Su trabajo es que el objeto nazca completo: se llama igual que la clase y no declara tipo de retorno.

```java
class Producto {
    private final String nombre;
    private final int unidades;

    Producto(String nombre, int unidades) {
        this.nombre = nombre;       // this.nombre es el atributo; nombre, el parámetro
        this.unidades = unidades;
    }

    Producto(String nombre) {       // sobrecarga: mismo nombre, otros parámetros
        this(nombre, 0);            // llama al otro constructor
    }
}
```

- Si **no escribes ninguno**, Java pone uno sin parámetros. En cuanto escribes el tuyo, ese regalo desaparece.
- Puedes tener **todos los que quieras** mientras cambien los parámetros. Eso es *sobrecargar*.
- `this(…)` llama a otro constructor de la misma clase. Evita copiar las comprobaciones.
- `super(…)` llama al de la clase madre. Si no lo escribes, Java llama a `super()` sin argumentos.

## El error clásico

`nombre = nombre;` sin `this` asigna el parámetro a sí mismo. Compila, y el atributo se queda en `null`.

**Qué cedes:** con muchos constructores es fácil confundir el orden de los argumentos. Si necesitas más de tres o cuatro, suele faltar una clase en medio.
