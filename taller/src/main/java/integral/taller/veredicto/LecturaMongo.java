package integral.taller.veredicto;

import java.util.regex.Matcher;
import java.util.regex.Pattern;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** Traduce la salida de mongosh: antes de la marca habla el código del reto; después, la comprobación. */
public final class LecturaMongo {

    private static final JsonMapper JSON = new JsonMapper();
    private static final Pattern MENSAJE = Pattern.compile("\"message\": (\"(?:[^\"\\\\]|\\\\.)*\")");
    private static final String TIEMPO = "La consulta no terminó a tiempo.";

    private LecturaMongo() {}

    public static Veredicto leer(Salida salida, String marca, JsonNode esperado) {
        if (salida.agotoElTiempo()) {
            return new Veredicto(Resultado.TIEMPO, TIEMPO);
        }
        int corte = salida.texto().lastIndexOf(marca);
        if (corte < 0) {
            return new Veredicto(Resultado.NO_EJECUTA, mensaje(salida.texto()));
        }
        String comprobacion = salida.texto().substring(corte + marca.length());
        return salida.codigo() == 0
                ? Comparador.comparar(esperado, JSON.readTree(comprobacion))
                : new Veredicto(Resultado.FALLO, mensaje(comprobacion));
    }

    private static String mensaje(String error) {
        Matcher hallado = MENSAJE.matcher(error);
        return hallado.find() ? JSON.readValue(hallado.group(1), String.class) : error.strip();
    }
}
