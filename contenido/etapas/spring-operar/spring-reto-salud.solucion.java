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
        return ResponseEntity.ok("viva");
    }

    @GetMapping("/lista")
    public ResponseEntity<Informe> lista() {
        List<String> fallan = new ArrayList<>();
        boolean lista = true;
        for (Pieza pieza : piezas) {
            if (!responde(pieza)) {
                fallan.add(pieza.nombre());
                if (pieza.imprescindible()) {
                    lista = false;
                }
            }
        }
        return ResponseEntity.status(lista ? 200 : 503).body(new Informe(lista, fallan));
    }

    private boolean responde(Pieza pieza) {
        try {
            return pieza.responde();
        } catch (RuntimeException e) {
            return false;
        }
    }
}
