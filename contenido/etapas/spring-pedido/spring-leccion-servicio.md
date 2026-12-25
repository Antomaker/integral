Las clases ya están unidas. ¿Dónde se escribe «confirmar una compra»? No es cosa de `Pedido`, que no sabe buscar clientes, ni del repositorio, que solo guarda y lee. Es cosa de un **servicio**.

```java
@Service
public class Tienda {
    private final Clientes clientes;
    private final Pedidos pedidos;

    public Tienda(Clientes clientes, Pedidos pedidos) {
        this.clientes = clientes;
        this.pedidos = pedidos;
    }
}
```

## Quién crea qué

Tú nunca escribes `new Tienda(…)`. Al arrancar, Spring ve `@Service`, mira qué pide el constructor, busca esos objetos y la crea. A cada objeto que fabrica y guarda Spring se le llama **bean**. Darle a una clase lo que necesita, en lugar de que ella lo busque, se llama **inyección de dependencias**.

Los repositorios son interfaces y tampoco los implementas tú: los fabrica Spring Data.

## Por qué por el constructor

- Los campos pueden ser `final`: nadie los cambia después.
- No existe una `Tienda` a medias, sin repositorio.
- En una prueba le pasas los que quieras con un `new` normal.

Verás código antiguo con `@Autowired` encima de los campos. Funciona, pero pierde las tres ventajas.

## Cada capa, lo suyo

- **Entidad**: sus propias reglas. Ni cantidades negativas ni líneas sueltas.
- **Repositorio**: cómo se lee y se guarda.
- **Servicio**: el orden de los pasos y qué va junto.

## Lo que cedes

Una clase más y un salto más al leer el código. Si un servicio solo llama a `findById` y lo devuelve, no está aportando nada.
