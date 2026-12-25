import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.logging.LogManager;

class Prueba {
    private static final String COLUMNAS = """
            select table_name || '.' || column_name from information_schema.columns
            where table_schema = 'public' and is_nullable = 'NO'
            and table_name || '.' || column_name in ('pedidos.cliente_id', 'lineas.pedido_id', 'lineas.producto_id', 'lineas.cantidad', 'lineas.precio')
            order by 1""";

    static void probar() {
        LogManager.getLogManager().reset(); // el registro de Hibernate taparía el resultado
        sinBase();
        Comprobar.igual("Pedido y Linea son entidades", true, esEntidad(Pedido.class) && esEntidad(Linea.class));
        try (EntityManagerFactory datos = abrir()) {
            Comprobar.igual("las tablas tienen las columnas pedidas, sin null",
                    List.of("lineas.cantidad", "lineas.pedido_id", "lineas.precio", "lineas.producto_id", "pedidos.cliente_id"),
                    datos.callInTransaction(em -> em.createNativeQuery(COLUMNAS, String.class).getResultList()));
            Long id = guardar(datos);
            Comprobar.igual("guardar el pedido guarda sus 2 líneas", 2L,
                    datos.callInTransaction(em -> em.createNativeQuery("select count(*) from lineas", Long.class).getSingleResult()));
            seLeeCuandoSePide(datos, id);
            datos.runInTransaction(em -> em.createQuery("update Producto p set p.precio = 99").executeUpdate());
            Comprobar.igual("aunque suban los precios, el total es el de aquel día", new BigDecimal("52.00"),
                    datos.callInTransaction(em -> em.find(Pedido.class, id).total()));
        }
    }

    private static void sinBase() {
        Producto taza = new Producto("Taza", "20.00");
        Pedido pedido = new Pedido(new Cliente("Ana"));
        pedido.agregar(taza, 2);
        pedido.agregar(new Producto("Plato", "12.50"), 1);
        Comprobar.igual("2 tazas de 20.00 y 1 plato de 12.50 suman 52.50", new BigDecimal("52.50"), pedido.total());
        Comprobar.lanza("agregar rechaza una cantidad de 0", IllegalArgumentException.class, () -> pedido.agregar(taza, 0));
        Comprobar.igual("y el total no ha cambiado", new BigDecimal("52.50"), pedido.total());
    }

    private static void seLeeCuandoSePide(EntityManagerFactory datos, Long id) {
        PersistenceUtil carga = Persistence.getPersistenceUtil();
        Comprobar.igual("leer el pedido no lee a su cliente", false, datos.callInTransaction(em -> carga.isLoaded(em.find(Pedido.class, id), "cliente")));
        Comprobar.igual("leer una línea no lee su pedido ni su producto", false, datos.callInTransaction(em -> {
            Linea linea = em.createQuery("select l from Linea l", Linea.class).setMaxResults(1).getSingleResult();
            return carga.isLoaded(linea, "pedido") || carga.isLoaded(linea, "producto");
        }));
        Comprobar.igual("y cuando se pide, su cliente es Ana", "Ana", datos.callInTransaction(em -> em.find(Pedido.class, id).cliente().nombre()));
    }

    private static Long guardar(EntityManagerFactory datos) {
        return datos.callInTransaction(em -> {
            Cliente ana = new Cliente("Ana");
            Producto taza = new Producto("Taza", "20.00");
            Producto plato = new Producto("Plato", "12.00");
            em.persist(ana);
            em.persist(taza);
            em.persist(plato);
            Pedido pedido = new Pedido(ana);
            pedido.agregar(taza, 2);
            pedido.agregar(plato, 1);
            em.persist(pedido);
            return pedido.id();
        });
    }

    private static boolean esEntidad(Class<?> clase) {
        return clase.isAnnotationPresent(Entity.class);
    }

    private static EntityManagerFactory abrir() {
        return new PersistenceConfiguration("tienda")
                .managedClass(Cliente.class).managedClass(Producto.class).managedClass(Pedido.class).managedClass(Linea.class)
                .property("jakarta.persistence.jdbc.url", "jdbc:h2:mem:tienda;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory();
    }
}

@Entity
@Table(name = "clientes")
class Cliente {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false) private String nombre;

    protected Cliente() {}

    Cliente(String nombre) { this.nombre = nombre; }

    String nombre() { return nombre; }
}

@Entity
@Table(name = "productos")
class Producto {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false) private String nombre;
    @Column(nullable = false, precision = 10, scale = 2) private BigDecimal precio;

    protected Producto() {}

    Producto(String nombre, String precio) {
        this.nombre = nombre;
        this.precio = new BigDecimal(precio);
    }

    BigDecimal precio() { return precio; }
}
