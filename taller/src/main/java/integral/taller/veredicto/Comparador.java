package integral.taller.veredicto;

import java.util.Comparator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import java.util.stream.Stream;
import tools.jackson.databind.JsonNode;

/**
 * Compara datos, no texto: 20 y 20.00 son el mismo precio. El orden de las filas sí cuenta.
 * El detalle es una línea por caso, para que quien falla vea qué dato cambió sin comparar dos bloques a ojo.
 */
public final class Comparador {

    private static final Comparator<JsonNode> POR_VALOR = (a, b) -> {
        if (a.isNumber() && b.isNumber()) {
            return a.decimalValue().compareTo(b.decimalValue());
        }
        return a.equals(b) ? 0 : 1;
    };

    /** Un dato comprobado: dónde está y, si no coincide, por qué. */
    private record Linea(boolean pasa, String texto) {

        static Linea bien(String ruta) {
            return new Linea(true, "✔ " + nombrar(ruta));
        }

        static Linea mal(String ruta, String motivo) {
            return new Linea(false, "✘ " + nombrar(ruta) + ": " + motivo);
        }

        private static String nombrar(String ruta) {
            return ruta.isEmpty() ? "resultado" : ruta;
        }
    }

    private Comparador() {}

    public static Veredicto comparar(JsonNode esperado, JsonNode obtenido) {
        List<Linea> lineas = recorrer("", esperado, obtenido).toList();
        Resultado resultado = lineas.stream().allMatch(Linea::pasa) ? Resultado.APROBADO : Resultado.FALLO;
        return new Veredicto(resultado, lineas.stream().map(Linea::texto).collect(Collectors.joining("\n")));
    }

    private static Stream<Linea> recorrer(String ruta, JsonNode esperado, JsonNode obtenido) {
        if (esperado.isObject() && obtenido.isObject()) {
            return campos(ruta, esperado, obtenido);
        }
        if (obtenido.isArray() && esperado.path(0).isObject()) {
            return elementos(ruta, esperado, obtenido);
        }
        return Stream.of(esperado.equals(POR_VALOR, obtenido)
                ? Linea.bien(ruta)
                : Linea.mal(ruta, "se esperaba " + esperado + " y se obtuvo " + obtenido));
    }

    private static Stream<Linea> campos(String ruta, JsonNode esperado, JsonNode obtenido) {
        Set<String> nombres = new LinkedHashSet<>(esperado.propertyNames());
        nombres.addAll(obtenido.propertyNames());
        return nombres.stream().flatMap(nombre -> {
            String campo = unir(ruta, nombre);
            if (!obtenido.has(nombre)) {
                return Stream.of(Linea.mal(campo, "falta, se esperaba " + esperado.get(nombre)));
            }
            return esperado.has(nombre)
                    ? recorrer(campo, esperado.get(nombre), obtenido.get(nombre))
                    : Stream.of(Linea.mal(campo, "sobra"));
        });
    }

    private static Stream<Linea> elementos(String ruta, JsonNode esperado, JsonNode obtenido) {
        if (esperado.size() != obtenido.size()) {
            return Stream.of(Linea.mal(ruta, "se esperaban " + esperado.size() + " elementos y hay "
                    + obtenido.size() + ": " + obtenido));
        }
        return IntStream.range(0, esperado.size()).boxed()
                .flatMap(i -> elemento(unir(ruta, rotulo(esperado.get(i), i)), esperado.get(i), obtenido.get(i)));
    }

    /** Un elemento igual ocupa una línea; uno distinto, solo las de lo que cambia. */
    private static Stream<Linea> elemento(String ruta, JsonNode esperado, JsonNode obtenido) {
        return esperado.equals(POR_VALOR, obtenido)
                ? Stream.of(Linea.bien(ruta))
                : recorrer(ruta, esperado, obtenido).filter(linea -> !linea.pasa());
    }

    /** El primer texto de la fila la nombra mejor que su posición. */
    private static String rotulo(JsonNode fila, int posicion) {
        return fila.valueStream().filter(JsonNode::isString).map(JsonNode::asString)
                .findFirst().orElse("fila " + (posicion + 1));
    }

    private static String unir(String ruta, String nombre) {
        return ruta.isEmpty() ? nombre : ruta + " · " + nombre;
    }
}
