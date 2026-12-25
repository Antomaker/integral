import java.util.Map;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

class SinExistencias extends Exception {
    SinExistencias(String producto) {
        super("No quedan existencias de " + producto);
    }
}

interface Clientes extends JpaRepository<Cliente, Long> {
}

interface Pedidos extends JpaRepository<Pedido, Long> {
}

interface Productos extends JpaRepository<Producto, Long> {
    @Modifying
    @Query("update Producto p set p.existencias = p.existencias - :cantidad where p.id = :id")
    int descontar(@Param("id") Long id, @Param("cantidad") int cantidad);
}

@Service
public class Tienda {
    private final Clientes clientes;
    private final Productos productos;
    private final Pedidos pedidos;

    public Tienda(Clientes clientes, Productos productos, Pedidos pedidos) {
        this.clientes = clientes;
        this.productos = productos;
        this.pedidos = pedidos;
    }

    public Long confirmar(Long clienteId, Map<Long, Integer> carrito) throws SinExistencias {
        Pedido pedido = new Pedido(clientes.findById(clienteId).orElseThrow());
        for (Map.Entry<Long, Integer> linea : carrito.entrySet()) {
            Producto producto = productos.findById(linea.getKey()).orElseThrow();
            if (producto.existencias() < linea.getValue()) {
                throw new SinExistencias(producto.nombre());
            }
            productos.descontar(linea.getKey(), linea.getValue());
            pedido.agregar(producto, linea.getValue());
        }
        return pedidos.save(pedido).id();
    }
}
