import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

record Producto(Long id, String nombre, BigDecimal precio) {
}

interface Catalogo {
    Producto leer(Long id);

    void cambiarPrecio(Long id, BigDecimal precio);
}

interface Reloj {
    long ahora();
}

public class CatalogoConCache implements Catalogo {
    private final Catalogo catalogo;
    private final Reloj reloj;
    private final long ttl;

    public CatalogoConCache(Catalogo catalogo, Reloj reloj, long ttl) {
        this.catalogo = catalogo;
        this.reloj = reloj;
        this.ttl = ttl;
    }

    @Override
    public Producto leer(Long id) {
        return catalogo.leer(id);
    }

    @Override
    public void cambiarPrecio(Long id, BigDecimal precio) {
        catalogo.cambiarPrecio(id, precio);
    }
}
