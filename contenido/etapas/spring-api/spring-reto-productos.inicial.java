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

public class ProductosController {
    private final Catalogo catalogo;

    public ProductosController(Catalogo catalogo) {
        this.catalogo = catalogo;
    }

    public List<Producto> listar(String texto) {
        return catalogo.queContienen(texto);
    }
}
