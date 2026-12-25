import java.math.BigDecimal;

class Prueba {
    static void probar() {
        Producto taza = new Producto("Taza", new BigDecimal("19.90"));
        Comprobar.igual("guarda el nombre", "Taza", taza.nombre());
        Comprobar.igual("guarda el precio", new BigDecimal("19.90"), taza.precio());
        Comprobar.igual("acepta el precio cero", 0, new Producto("Muestra", BigDecimal.ZERO).precio().signum());
        Comprobar.lanza("rechaza un precio negativo", IllegalArgumentException.class,
                () -> new Producto("Taza", new BigDecimal("-0.01")));
        Comprobar.lanza("rechaza un nombre en blanco", IllegalArgumentException.class,
                () -> new Producto("  ", BigDecimal.ONE));

        Producto rebajada = taza.conDescuento(15);
        Comprobar.igual("rebaja un 15 % y redondea", new BigDecimal("16.92"), rebajada.precio());
        Comprobar.igual("la rebajada conserva el nombre", "Taza", rebajada.nombre());
        Comprobar.igual("el original no cambia", new BigDecimal("19.90"), taza.precio());
    }
}
