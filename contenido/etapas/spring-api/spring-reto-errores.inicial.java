import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.net.URI;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

class NoExiste extends RuntimeException {
    NoExiste(String que) {
        super("No existe " + que);
    }
}

class SinExistencias extends RuntimeException {
    SinExistencias(String producto) {
        super("No quedan existencias de " + producto);
    }
}

record LineaNueva(Long productoId, int cantidad) {
}

record PedidoNuevo(Long clienteId, List<LineaNueva> lineas) {
}

record PedidoVisto(Long id) {
}

/** Confirma el pedido y devuelve su id. Lanza NoExiste o SinExistencias. */
interface Tienda {
    Long confirmar(PedidoNuevo pedido);
}

@RestController
@RequestMapping("/pedidos")
public class PedidosController {
    private final Tienda tienda;

    public PedidosController(Tienda tienda) {
        this.tienda = tienda;
    }

    @PostMapping
    public ResponseEntity<PedidoVisto> crear(@RequestBody PedidoNuevo pedido) {
        Long id = tienda.confirmar(pedido);
        return ResponseEntity.created(URI.create("/pedidos/" + id)).body(new PedidoVisto(id));
    }
}

@RestControllerAdvice
class Errores {
}
