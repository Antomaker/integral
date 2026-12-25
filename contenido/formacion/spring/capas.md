Cada capa tiene un idioma y no habla el de las demás.

| Capa | Habla de | No sabe de |
|---|---|---|
| Controlador | HTTP: rutas, JSON, códigos | Reglas de negocio |
| Servicio | El negocio: descuentos, stock | HTTP |
| Repositorio | La base de datos | Las dos anteriores |

```java
@RestController
@RequestMapping("/api/pedidos")
class ControladorPedidos {
    private final ServicioPedidos servicio;
    ControladorPedidos(ServicioPedidos servicio) { this.servicio = servicio; }

    @PostMapping
    ResponseEntity<PedidoRespuesta> crear(@RequestBody PedidoNuevo nuevo) {
        PedidoRespuesta creado = servicio.crear(nuevo);
        return ResponseEntity.status(HttpStatus.CREATED).body(creado);
    }
}
```

El controlador recibe el JSON ya convertido en objeto, llama **una vez** al servicio y elige el código. Nada más.

- «10 % de descuento a clientes premium» → **servicio**.
- El servicio **no devuelve `ResponseEntity`**: eso es HTTP, y mañana quizá lo llame una tarea nocturna que no tiene HTTP.

La señal de alarma es un controlador de 200 líneas: esa lógica no se puede probar ni reutilizar sin levantar la web.

Entre capas viajan **DTO** (`PedidoNuevo`, `PedidoRespuesta`) y no tus entidades. Así, añadir una columna no la publica sin querer.

**Qué cedes:** en una aplicación pequeña, la capa de en medio a veces solo pasa el recado. Es el precio de tener dónde poner la regla cuando llegue.
