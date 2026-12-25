import jakarta.persistence.Entity;
import jakarta.persistence.EntityManagerFactory;
import jakarta.persistence.PersistenceConfiguration;
import java.lang.reflect.Constructor;
import java.lang.reflect.Modifier;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.logging.LogManager;

class Prueba {
    static void probar() {
        LogManager.getLogManager().reset(); // el registro de Hibernate taparía el resultado
        Comprobar.igual("Producto es una entidad", true, Producto.class.isAnnotationPresent(Entity.class));
        Comprobar.igual("tiene un constructor sin parámetros para Hibernate", true, constructores().anyMatch(c -> c.getParameterCount() == 0));
        Comprobar.igual("ese constructor no es público: nadie más debería usarlo", false,
                constructores().anyMatch(c -> c.getParameterCount() == 0 && Modifier.isPublic(c.getModifiers())));
        Comprobar.lanza("tu constructor sigue rechazando un precio negativo", IllegalArgumentException.class,
                () -> new Producto("Taza", new BigDecimal("-1")));

        try (EntityManagerFactory tienda = abrir()) {
            laTabla(tienda);
            guardarYLeer(tienda);
        }
    }

    private static java.util.stream.Stream<Constructor<?>> constructores() {
        return Arrays.stream(Producto.class.getDeclaredConstructors());
    }

    private static EntityManagerFactory abrir() {
        return new PersistenceConfiguration("tienda").managedClass(Producto.class)
                .property("jakarta.persistence.jdbc.url", "jdbc:h2:mem:tienda;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE")
                .property("jakarta.persistence.schema-generation.database.action", "create")
                .createEntityManagerFactory();
    }

    private static void laTabla(EntityManagerFactory tienda) {
        Comprobar.igual("la tabla se llama productos", 1L, contar(tienda, "tables where table_name = 'productos'"));
        for (String columna : new String[] {"nombre", "precio"}) {
            Comprobar.igual(columna + " es obligatorio en la tabla", 1L,
                    contar(tienda, "columns where table_name = 'productos' and column_name = '" + columna + "' and is_nullable = 'NO'"));
        }
        Comprobar.igual("precio guarda 10 cifras, 2 decimales", 1L,
                contar(tienda, "columns where table_name = 'productos' and column_name = 'precio' and numeric_precision = 10 and numeric_scale = 2"));
        Comprobar.igual("la base de datos genera el id", 1L,
                contar(tienda, "columns where table_name = 'productos' and column_name = 'id' and is_identity = 'YES'"));
    }

    private static long contar(EntityManagerFactory tienda, String que) {
        return tienda.callInTransaction(em ->
                ((Number) em.createNativeQuery("select count(*) from information_schema." + que).getSingleResult()).longValue());
    }

    private static void guardarYLeer(EntityManagerFactory tienda) {
        Producto taza = new Producto("Taza", new BigDecimal("19.90"));
        Comprobar.igual("antes de guardar no tiene id", null, taza.id());
        tienda.runInTransaction(em -> em.persist(taza));
        Comprobar.igual("al guardar recibe su id", 1L, taza.id());
        tienda.runInTransaction(em -> {
            Producto leida = em.find(Producto.class, 1L);
            Comprobar.igual("se lee el nombre", "Taza", leida.nombre());
            Comprobar.igual("se lee el precio", new BigDecimal("19.90"), leida.precio());
            leida.cambiarPrecio(new BigDecimal("15.00"));
        });
        Comprobar.igual("el precio nuevo llega a la base sin guardarlo a mano", new BigDecimal("15.00"),
                tienda.callInTransaction(em -> em.find(Producto.class, 1L).precio()));
        Comprobar.lanza("cambiarPrecio rechaza un precio negativo", IllegalArgumentException.class,
                () -> taza.cambiarPrecio(new BigDecimal("-1")));
    }
}
