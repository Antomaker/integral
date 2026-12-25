import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class Pedido {
    private Long id;

    private Cliente cliente;

    private List<Linea> lineas = new ArrayList<>();

    public Pedido(Cliente cliente) {
        this.cliente = cliente;
    }

    public void agregar(Producto producto, int cantidad) {
    }

    public BigDecimal total() {
        return BigDecimal.ZERO;
    }

    public Long id() {
        return id;
    }

    public Cliente cliente() {
        return cliente;
    }
}

class Linea {
    private Long id;

    private Pedido pedido;

    private Producto producto;

    private int cantidad;

    private BigDecimal precio;
}
