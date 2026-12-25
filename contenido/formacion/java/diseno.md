Diseñar es decidir dónde va cada cosa para que el próximo cambio sea pequeño.

## Una razón para cambiar

La **responsabilidad única** (la S de SOLID) pregunta: ¿quién me pediría tocar esta clase? Si la respuesta son dos personas distintas, son dos clases.

## Recibir en vez de crear

```java
class Factura {
    private final Impuesto impuesto;
    Factura(Impuesto impuesto) { this.impuesto = impuesto; }   // llega de fuera
    double total(double base) { return base + impuesto.de(base); }
}
interface Impuesto { double de(double base); }

System.out.println(new Factura(b -> b * 0.5).total(100));      // 150.0
```

Si `Factura` hiciera `new IvaEspana()` por dentro, estaría casada con él. Al **inyectarlo** puedes cambiarlo sin abrir la clase. Y como `Impuesto` es una interfaz con varias versiones intercambiables, esto es además el patrón **Strategy**.

## MVC: tres trabajos separados

- **Modelo**: los datos y las reglas. No sabe que existe una pantalla.
- **Vista**: lo que se ve. No decide nada.
- **Controlador**: recoge lo que hace el usuario, llama al modelo y refresca la vista.

La ganancia está en que el mismo modelo sirve para una ventana, una web o una prueba. La señal de que se ha roto: una regla de negocio dentro de un botón.

**Qué cedes:** más clases y más saltos para seguir una acción. En un programa de una pantalla que nadie mantendrá, es peso de más.
