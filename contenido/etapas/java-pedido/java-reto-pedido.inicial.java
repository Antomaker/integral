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
        lineas.put(producto, cantidad);
    }

    public Map<String, Integer> lineas() {
        return lineas;
    }

    public void confirmar(Map<String, Integer> existencias) {
        for (Map.Entry<String, Integer> linea : lineas.entrySet()) {
            int quedan = existencias.get(linea.getKey());
            existencias.put(linea.getKey(), quedan - linea.getValue());
        }
    }
}
