Esta clase tiene un problema que no se ve:

```java
class ServicioPedidos {
    private final Correo correo = new Correo("smtp.real.com");
}
```

Con ese `new` ha elegido ella misma su correo. No puedes cambiarlo, y probarla enviaría mensajes de verdad.

## Dale la vuelta

```java
interface Notificador { void avisar(String texto); }

class ServicioPedidos {
    private final Notificador notificador;
    ServicioPedidos(Notificador notificador) { this.notificador = notificador; }
    void confirmar() { notificador.avisar("Pedido confirmado"); }
}
```

Ahora depende del **contrato** y lo recibe de fuera. En una prueba le das uno que apunta los mensajes en una lista.

## ¿Y quién los crea?

En Spring, el **contenedor** (`ApplicationContext`). Al arrancar busca tus clases anotadas, las construye en el orden correcto y entrega a cada una lo que pide en su constructor.

- **Inversión de control** es el principio: no creas tus piezas, te las dan.
- **Inyección de dependencias** es la técnica con la que Spring lo hace.

Pide siempre por **constructor**: el atributo puede ser `final`, la clase se prueba sin Spring, y si pide siete cosas, se nota que hace demasiado.

**Qué cedes:** para saber qué implementación llega hay que conocer la configuración; ya no está escrita al lado. Y un error de montaje aparece al arrancar, no al compilar.
