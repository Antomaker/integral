import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;

class Prueba {
    private static long hora = 100;

    static void probar() throws InterruptedException {
        Base base = new Base();
        Catalogo catalogo = new CatalogoConCache(base, () -> hora, 60);

        Comprobar.igual("la primera lectura trae la taza", "Taza", catalogo.leer(1L).nombre());
        catalogo.leer(1L);
        Comprobar.igual("leerla dos veces pregunta una vez a la base", 1, base.lecturas.get());
        catalogo.leer(2L);
        Comprobar.igual("otro producto sí va a la base", 2, base.lecturas.get());

        hora = 159;
        catalogo.leer(1L);
        Comprobar.igual("en el segundo 159 la copia todavía vale", 2, base.lecturas.get());
        hora = 160;
        catalogo.leer(1L);
        Comprobar.igual("en el 160 ha caducado", 3, base.lecturas.get());
        catalogo.leer(1L);
        Comprobar.igual("y la copia nueva vuelve a valer", 3, base.lecturas.get());

        catalogo.leer(2L);
        int antes = base.lecturas.get();
        catalogo.cambiarPrecio(1L, new BigDecimal("24"));
        Comprobar.igual("cambiar el precio llega a la base", new BigDecimal("24"), base.productos.get(1L).precio());
        Comprobar.igual("y se lee el precio nuevo, no la copia", new BigDecimal("24"), catalogo.leer(1L).precio());
        catalogo.leer(2L);
        Comprobar.igual("sin olvidar la copia del plato", antes + 1, base.lecturas.get());

        hora = 1000;
        antes = base.lecturas.get();
        List<Thread> hilos = new ArrayList<>();
        for (int i = 0; i < 20; i++) {
            hilos.add(Thread.startVirtualThread(() -> catalogo.leer(1L)));
        }
        for (Thread hilo : hilos) {
            hilo.join();
        }
        Comprobar.igual("veinte a la vez, una sola lectura", antes + 1, base.lecturas.get());
    }

    private static class Base implements Catalogo {
        private final Map<Long, Producto> productos = new HashMap<>(Map.of(
                1L, new Producto(1L, "Taza", new BigDecimal("19.90")), 2L, new Producto(2L, "Plato", new BigDecimal("12"))));
        private final AtomicInteger lecturas = new AtomicInteger();

        @Override
        public Producto leer(Long id) {
            lecturas.incrementAndGet();
            try {
                Thread.sleep(20); // lo que tarda una base: da tiempo a que lleguen los demás hilos
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
            return productos.get(id);
        }

        @Override
        public void cambiarPrecio(Long id, BigDecimal precio) {
            productos.put(id, new Producto(id, productos.get(id).nombre(), precio));
        }
    }
}
