import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.List;

public class Cola {
    private final int maximo;
    private final Deque<String> espera = new ArrayDeque<>();

    public Cola(int maximo) {
        this.maximo = maximo;
    }

    public boolean meter(String pedido) {
        if (espera.contains(pedido)) {
            return true;
        }
        if (espera.size() >= maximo) {
            return false;
        }
        espera.addLast(pedido);
        return true;
    }

    public List<String> sacar(int cuantos) {
        List<String> salen = new ArrayList<>();
        while (salen.size() < cuantos && !espera.isEmpty()) {
            salen.add(espera.pollFirst());
        }
        return salen;
    }

    public int segundosDeEspera(int porSegundo) {
        return (espera.size() + porSegundo - 1) / porSegundo;
    }
}
