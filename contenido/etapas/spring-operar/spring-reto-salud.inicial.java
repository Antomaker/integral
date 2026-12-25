import java.util.ArrayList;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

// No cambies ni Pieza ni Informe.
interface Pieza {
    String nombre();

    /** Si la tienda no puede vender sin ella. */
    boolean imprescindible();

    /** Puede devolver false, o lanzar una excepción si no llega a hablar con ella. */
    boolean responde();
}

/** Lo que se contesta: si está lista, y los nombres de las piezas que fallan. */
record Informe(boolean lista, List<String> fallan) {
}

@RestController
@RequestMapping("/salud")
public class SaludController {
    private final List<Pieza> piezas;

    public SaludController(List<Pieza> piezas) {
        this.piezas = piezas;
    }

    @GetMapping("/viva")
    public ResponseEntity<String> viva() {
        for (Pieza pieza : piezas) {
            if (!pieza.responde()) {
                return ResponseEntity.status(503).body("mal");
            }
        }
        return ResponseEntity.ok("viva");
    }
}
