import java.util.HashMap;
import java.util.Map;

class Prueba {
    static void probar() {
        Pedido pedido = pedir();
        Comprobar.igual("suma las unidades de un producto repetido", 3, pedido.lineas().get("Taza"));
        Comprobar.igual("cada producto tiene su línea", 2, pedido.lineas().size());
        Comprobar.lanza("rechaza pedir cero unidades", IllegalArgumentException.class, () -> pedido.agregar("Taza", 0));
        Comprobar.lanza("rechaza pedir unidades negativas", IllegalArgumentException.class, () -> pedido.agregar("Taza", -2));

        estropear(pedido.lineas());
        Comprobar.igual("nadie cambia el pedido desde fuera", Map.of("Taza", 3, "Plato", 1), pedido.lineas());

        Map<String, Integer> existencias = new HashMap<>(Map.of("Taza", 5, "Plato", 1, "Vaso", 7));
        pedido.confirmar(existencias);
        Comprobar.igual("descuenta lo pedido, hasta la última unidad", Map.of("Taza", 2, "Plato", 0, "Vaso", 7), existencias);

        noToca("Plato", Map.of("Taza", 5, "Plato", 0));
        noToca("Taza", Map.of("Taza", 2, "Plato", 4));
        noToca("Plato", Map.of("Taza", 5));
        noToca("Taza", Map.of("Plato", 4));
    }

    private static Pedido pedir() {
        Pedido pedido = new Pedido();
        pedido.agregar("Taza", 1);
        pedido.agregar("Plato", 1);
        pedido.agregar("Taza", 2);
        return pedido;
    }

    /** Una copia suelta o una que no admite cambios: las dos valen. */
    private static void estropear(Map<String, Integer> lineas) {
        try {
            lineas.put("Taza", 99);
        } catch (UnsupportedOperationException e) {
            return;
        }
    }

    /** Se prueba con cada producto: con uno solo, el orden del mapa podría esconder el fallo. */
    private static void noToca(String falta, Map<String, Integer> antes) {
        Map<String, Integer> existencias = new HashMap<>(antes);
        String caso = "con existencias " + antes;
        try {
            pedir().confirmar(existencias);
        } catch (SinExistencias e) {
            Comprobar.igual("avisa de que falta " + falta + " " + caso, true, e.getMessage().contains(falta));
            Comprobar.igual("no descuenta nada " + caso, antes, existencias);
            return;
        }
        throw new AssertionError("falta " + falta + " " + caso + ": se esperaba SinExistencias y no se lanzó nada");
    }
}
