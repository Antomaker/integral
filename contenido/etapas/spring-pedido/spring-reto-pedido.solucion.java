import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "pedidos")
public class Pedido {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "cliente_id")
    private Cliente cliente;

    @OneToMany(mappedBy = "pedido", cascade = CascadeType.ALL)
    private List<Linea> lineas = new ArrayList<>();

    protected Pedido() {
    }

    public Pedido(Cliente cliente) {
        this.cliente = cliente;
    }

    public void agregar(Producto producto, int cantidad) {
        lineas.add(new Linea(this, producto, cantidad));
    }

    public BigDecimal total() {
        BigDecimal total = BigDecimal.ZERO;
        for (Linea linea : lineas) {
            total = total.add(linea.subtotal());
        }
        return total;
    }

    public Long id() {
        return id;
    }

    public Cliente cliente() {
        return cliente;
    }
}

@Entity
@Table(name = "lineas")
class Linea {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "pedido_id")
    private Pedido pedido;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "producto_id")
    private Producto producto;

    @Column(nullable = false)
    private int cantidad;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal precio;

    protected Linea() {
    }

    Linea(Pedido pedido, Producto producto, int cantidad) {
        if (cantidad < 1) {
            throw new IllegalArgumentException("La cantidad tiene que ser al menos 1");
        }
        this.pedido = pedido;
        this.producto = producto;
        this.cantidad = cantidad;
        this.precio = producto.precio();
    }

    BigDecimal subtotal() {
        return precio.multiply(BigDecimal.valueOf(cantidad));
    }
}
