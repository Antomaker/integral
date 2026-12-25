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

record Copia(Producto producto, long caducaEn) {
}

public class CatalogoConCache implements Catalogo {
    private final Catalogo catalogo;
    private final Reloj reloj;
    private final long ttl;
    private final Map<Long, Copia> copias = new HashMap<>();

    public CatalogoConCache(Catalogo catalogo, Reloj reloj, long ttl) {
        this.catalogo = catalogo;
        this.reloj = reloj;
        this.ttl = ttl;
    }

    @Override
    public synchronized Producto leer(Long id) {
        long ahora = reloj.ahora();
        Copia copia = copias.get(id);
        if (copia != null && ahora < copia.caducaEn()) {
            return copia.producto();
        }
        Producto leido = catalogo.leer(id);
        copias.put(id, new Copia(leido, ahora + ttl));
        return leido;
    }

    @Override
    public synchronized void cambiarPrecio(Long id, BigDecimal precio) {
        catalogo.cambiarPrecio(id, precio);
        copias.remove(id);
    }
}
