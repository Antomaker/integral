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
        espera.addLast(pedido);
        return true;
    }

    public List<String> sacar(int cuantos) {
        List<String> salen = new ArrayList<>();
        return salen;
    }

    public int segundosDeEspera(int porSegundo) {
        return espera.size() / porSegundo;
    }
}
