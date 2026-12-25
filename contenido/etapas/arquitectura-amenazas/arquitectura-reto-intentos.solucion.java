import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

interface Reloj {
    long ahora();
}

public class Intentos {
    private final int maximo;
    private final long ventana;
    private final Reloj reloj;
    private final Map<String, List<Long>> fallos = new HashMap<>();

    public Intentos(int maximo, long ventana, Reloj reloj) {
        this.maximo = maximo;
        this.ventana = ventana;
        this.reloj = reloj;
    }

    public boolean puede(String quien) {
        List<Long> horas = fallos.get(quien);
        if (horas == null) {
            return true;
        }
        long limite = reloj.ahora() - ventana;
        horas.removeIf(hora -> hora <= limite);
        return horas.size() < maximo;
    }

    public void fallo(String quien) {
        fallos.computeIfAbsent(quien, q -> new ArrayList<>()).add(reloj.ahora());
    }

    public void acierto(String quien) {
        fallos.remove(quien);
    }
}
