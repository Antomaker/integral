import jakarta.persistence.*;
import java.math.BigDecimal;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.sql.SQLTimeoutException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Callable;
import java.util.logging.LogManager;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.support.JpaRepositoryFactoryBean;
import org.springframework.orm.jpa.JpaTransactionManager;
import org.springframework.transaction.annotation.EnableTransactionManagement;

class Prueba {
    private static final String BASE = "jdbc:h2:mem:tienda;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE;DB_CLOSE_DELAY=-1;LOCK_TIMEOUT=300";
    private static final long TAZA = 1;
    private static final long PLATO = 2;

    /** Lo que hace otro cliente justo después de que tu código lea un producto. Solo una vez. */
    static Runnable otroCliente = () -> {};

    static void probar() {
        LogManager.getLogManager().reset(); // los registros de Hibernate y Spring taparían el resultado
        System.setProperty("slf4j.internal.verbosity", "ERROR");
        try (var spring = new AnnotationConfigApplicationContext(Montaje.class, Tienda.class)) {
            Tienda tienda = spring.getBean(Tienda.class);
            pedidoNormal(tienda);
            faltaElSegundo(tienda);
            laUltimaTaza(tienda);
        }
    }

    private static void pedidoNormal(Tienda tienda) {
        existencias(3, 1);
        Object id = intentar(() -> tienda.confirmar(1L, carrito(TAZA, 2, PLATO, 1)));
        Comprobar.igual("un pedido normal se confirma y devuelve su id", 1L, id);
        Comprobar.igual("quedan 1 taza y 0 platos", "1 y 0", quedan());
        Comprobar.igual("el pedido se guarda con sus 2 líneas", 2L, contar("select count(*) from lineas where pedido_id = 1"));
    }

    private static void faltaElSegundo(Tienda tienda) {
        existencias(3, 0);
        Comprobar.igual("sin platos lanza SinExistencias", "SinExistencias", intentar(() -> tienda.confirmar(1L, carrito(TAZA, 2, PLATO, 1))));
        Comprobar.igual("y las tazas vuelven: siguen 3", "3 y 0", quedan());
        Comprobar.igual("no se guarda ningún pedido a medias", 1L, contar("select count(*) from pedidos"));
    }

    private static void laUltimaTaza(Tienda tienda) {
        existencias(1, 0);
        int[] seLleva = {0};
        otroCliente = () -> seLleva[0] = ejecutar("update productos set existencias = existencias - 1 where id = 1 and existencias >= 1");
        Object resultado = intentar(() -> tienda.confirmar(1L, carrito(TAZA, 1)));
        // Si descontaste antes de leer, el otro llega tarde y la taza es tuya: también es correcto.
        int vendidas = seLleva[0] + ("SinExistencias".equals(resultado) ? 0 : 1);
        Comprobar.igual("dos clientes quieren la última taza a la vez: se vende una sola vez", 1, vendidas);
        Comprobar.igual("y no quedan tazas negativas", "0 y 0", quedan());
    }

    private static Map<Long, Integer> carrito(long... datos) {
        Map<Long, Integer> carrito = new LinkedHashMap<>();
        for (int i = 0; i < datos.length; i += 2) {
            carrito.put(datos[i], (int) datos[i + 1]);
        }
        return carrito;
    }

    /** El resultado, o el nombre de lo que lanzó: así da igual si la excepción es comprobada. */
    private static Object intentar(Callable<Long> accion) {
        try {
            return accion.call();
        } catch (Exception e) {
            return e.getClass().getSimpleName();
        }
    }

    private static void existencias(int tazas, int platos) {
        ejecutar("update productos set existencias = case id when 1 then " + tazas + " else " + platos + " end");
    }

    private static String quedan() {
        return contar("select existencias from productos where id = 1") + " y " + contar("select existencias from productos where id = 2");
    }

    /** Devuelve las filas cambiadas. Si tu transacción ya tiene la fila, el otro cliente espera, se cansa y no cambia ninguna. */
    static int ejecutar(String sql) {
        try (var conexion = DriverManager.getConnection(BASE); var orden = conexion.createStatement()) {
            return orden.executeUpdate(sql);
        } catch (SQLTimeoutException e) {
            return 0;
        } catch (SQLException e) {
            throw new IllegalStateException(e);
        }
    }

    private static long contar(String sql) {
        try (var conexion = DriverManager.getConnection(BASE); var orden = conexion.createStatement(); var filas = orden.executeQuery(sql)) {
            filas.next();
            return filas.getLong(1);
        } catch (SQLException e) {
            throw new IllegalStateException(e);
        }
    }

    @Configuration
    @EnableTransactionManagement
    static class Montaje {
        @Bean
        EntityManagerFactory entityManagerFactory() {
            EntityManagerFactory fabrica = new PersistenceConfiguration("tienda")
                    .managedClass(Cliente.class).managedClass(Producto.class).managedClass(Pedido.class).managedClass(Linea.class)
                    .property("jakarta.persistence.jdbc.url", BASE)
                    .property("jakarta.persistence.schema-generation.database.action", "create")
                    .createEntityManagerFactory();
            ejecutar("insert into clientes (nombre) values ('Ana'); insert into productos (nombre, precio, existencias) values ('Taza', 20, 0), ('Plato', 12, 0)");
            return fabrica;
        }

        @Bean
        JpaTransactionManager transactionManager(EntityManagerFactory fabrica) {
            return new JpaTransactionManager(fabrica);
        }

        @Bean
        JpaRepositoryFactoryBean<Clientes, Cliente, Long> clientes() {
            return new JpaRepositoryFactoryBean<>(Clientes.class);
        }

        @Bean
        JpaRepositoryFactoryBean<Productos, Producto, Long> productos() {
            return new JpaRepositoryFactoryBean<>(Productos.class);
        }

        @Bean
        JpaRepositoryFactoryBean<Pedidos, Pedido, Long> pedidos() {
            return new JpaRepositoryFactoryBean<>(Pedidos.class);
        }
    }
}

@Entity
@Table(name = "clientes")
class Cliente {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false) private String nombre;

    protected Cliente() {}
}

@Entity
@Table(name = "productos")
class Producto {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false) private String nombre;
    @Column(nullable = false, precision = 10, scale = 2) private BigDecimal precio;
    @Column(nullable = false) private int existencias;

    protected Producto() {}

    Long id() { return id; }
    String nombre() { return nombre; }
    BigDecimal precio() { return precio; }
    int existencias() { return existencias; }

    @PostLoad
    void alLeer() {
        Runnable otro = Prueba.otroCliente;
        Prueba.otroCliente = () -> {};
        otro.run();
    }
}

@Entity
@Table(name = "pedidos")
class Pedido {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "cliente_id") private Cliente cliente;
    @OneToMany(mappedBy = "pedido", cascade = CascadeType.ALL) private List<Linea> lineas = new ArrayList<>();

    protected Pedido() {}

    Pedido(Cliente cliente) { this.cliente = cliente; }

    Long id() { return id; }

    void agregar(Producto producto, int cantidad) { lineas.add(new Linea(this, producto, cantidad)); }
}

@Entity
@Table(name = "lineas")
class Linea {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "pedido_id") private Pedido pedido;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "producto_id") private Producto producto;
    @Column(nullable = false) private int cantidad;
    @Column(nullable = false, precision = 10, scale = 2) private BigDecimal precio;

    protected Linea() {}

    Linea(Pedido pedido, Producto producto, int cantidad) {
        this.pedido = pedido;
        this.producto = producto;
        this.cantidad = cantidad;
        this.precio = producto.precio();
    }
}
