import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

class Prueba {
    static void probar() {
        Descuento rebajas = new Porcentaje(20);
        Comprobar.igual("Porcentaje rebaja un 20 %", euros("40.00"), rebajas.aplicar(euros("50")));
        Comprobar.igual("Porcentaje redondea a 2 decimales", euros("16.92"), new Porcentaje(15).aplicar(euros("19.90")));
        Comprobar.igual("un 100 % sale gratis", 0, new Porcentaje(100).aplicar(euros("50")).signum());
        Comprobar.lanza("rechaza un porcentaje mayor que 100", IllegalArgumentException.class, () -> new Porcentaje(101));
        Comprobar.lanza("rechaza un porcentaje negativo", IllegalArgumentException.class, () -> new Porcentaje(-1));

        cobra("sin descuentos cobra el total", "50", List.of());
        Descuento cupon = total -> total.subtract(euros("5"));
        cobra("acepta un descuento que no conoce", "45", List.of(cupon));
        cobra("primero el 10 %, después 5 €", "40", List.of(new Porcentaje(10), cupon));
        cobra("primero 5 €, después el 10 %", "40.50", List.of(cupon, new Porcentaje(10)));
        cobra("nunca cobra menos de 0", "0", List.of(total -> total.subtract(euros("80"))));

        List<Descuento> campania = new ArrayList<>(List.of(cupon));
        Caja caja = new Caja(campania);
        campania.add(new Porcentaje(50));
        Comprobar.igual("cambiar la lista después no cambia la caja", 0, caja.cobrar(euros("50")).compareTo(euros("45")));
    }

    /** Se compara el valor y no los decimales: 40 y 40.00 son el mismo precio. */
    private static void cobra(String caso, String esperado, List<Descuento> descuentos) {
        BigDecimal cobrado = new Caja(descuentos).cobrar(euros("50"));
        Comprobar.igual(caso + " (esperaba " + esperado + " y cobró " + cobrado + ")", 0, cobrado.compareTo(euros(esperado)));
    }

    private static BigDecimal euros(String cantidad) {
        return new BigDecimal(cantidad);
    }
}
