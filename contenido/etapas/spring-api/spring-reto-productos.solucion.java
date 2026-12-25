import java.math.BigDecimal;
import java.net.URI;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

// Así está por dentro. No cambies ni Producto ni Catalogo.
record Producto(Long id, String nombre, BigDecimal precio, BigDecimal coste) {
}

interface Catalogo {
    Optional<Producto> buscar(Long id);

    /** Los que llevan ese texto en el nombre. Con un texto vacío, todos. */
    List<Producto> queContienen(String texto);

    /** Lo guarda y lo devuelve con su id. */
    Producto guardar(String nombre, BigDecimal precio);
}

record ProductoNuevo(String nombre, BigDecimal precio) {
}

record ProductoVisto(Long id, String nombre, BigDecimal precio) {
}

@RestController
@RequestMapping("/productos")
public class ProductosController {
    private final Catalogo catalogo;

    public ProductosController(Catalogo catalogo) {
        this.catalogo = catalogo;
    }

    @GetMapping
    public List<ProductoVisto> listar(@RequestParam(defaultValue = "") String texto) {
        List<ProductoVisto> vistos = new ArrayList<>();
        for (Producto producto : catalogo.queContienen(texto)) {
            vistos.add(ver(producto));
        }
        return vistos;
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductoVisto> uno(@PathVariable Long id) {
        Optional<Producto> encontrado = catalogo.buscar(id);
        if (encontrado.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(ver(encontrado.get()));
    }

    @PostMapping
    public ResponseEntity<ProductoVisto> crear(@RequestBody ProductoNuevo nuevo) {
        Producto creado = catalogo.guardar(nuevo.nombre(), nuevo.precio());
        return ResponseEntity.created(URI.create("/productos/" + creado.id())).body(ver(creado));
    }

    private ProductoVisto ver(Producto producto) {
        return new ProductoVisto(producto.id(), producto.nombre(), producto.precio());
    }
}
