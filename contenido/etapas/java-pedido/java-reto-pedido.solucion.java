import java.util.HashMap;
import java.util.Map;

class SinExistencias extends RuntimeException {
    SinExistencias(String producto) {
        super("No quedan existencias de " + producto);
    }
}

public class Pedido {
    private final Map<String, Integer> lineas = new HashMap<>();

    public void agregar(String producto, int cantidad) {
        if (cantidad < 1) {
            throw new IllegalArgumentException("Pide al menos una unidad");
        }
        lineas.merge(producto, cantidad, Integer::sum);
    }

    public Map<String, Integer> lineas() {
        return Map.copyOf(lineas);
    }

    public void confirmar(Map<String, Integer> existencias) {
        for (Map.Entry<String, Integer> linea : lineas.entrySet()) {
            if (existencias.getOrDefault(linea.getKey(), 0) < linea.getValue()) {
                throw new SinExistencias(linea.getKey());
            }
        }
        for (Map.Entry<String, Integer> linea : lineas.entrySet()) {
            existencias.merge(linea.getKey(), -linea.getValue(), Integer::sum);
        }
    }
}
