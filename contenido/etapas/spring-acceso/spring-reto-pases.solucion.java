import static java.nio.charset.StandardCharsets.UTF_8;

import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.util.Base64;
import java.util.Optional;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

record Sesion(long usuario, String rol) {
}

public class Pases {
    private static final String CABECERA = "{\"alg\":\"HS256\",\"typ\":\"JWT\"}";
    private static final long DURACION = 900;

    private final byte[] clave;
    private final JsonMapper json = new JsonMapper();

    public Pases(String clave) {
        this.clave = clave.getBytes(UTF_8);
    }

    /** Ya está hecho: crea un token que vale 15 minutos desde «ahora», en segundos. */
    public String emitir(Sesion sesion, long ahora) {
        String datos = "{\"sub\":" + sesion.usuario() + ",\"rol\":\"" + sesion.rol() + "\",\"exp\":" + (ahora + DURACION) + "}";
        String contenido = enBase64(CABECERA.getBytes(UTF_8)) + "." + enBase64(datos.getBytes(UTF_8));
        return contenido + "." + firmar(contenido);
    }

    public Optional<Sesion> leer(String token, long ahora) {
        String[] partes = token.split("\\.");
        if (partes.length != 3) {
            return Optional.empty();
        }
        String contenido = partes[0] + "." + partes[1];
        if (!iguales(firmar(contenido), partes[2])) {
            return Optional.empty();
        }
        JsonNode datos = abrir(partes[1]);
        if (ahora >= datos.path("exp").asLong()) {
            return Optional.empty();
        }
        return Optional.of(new Sesion(datos.path("sub").asLong(), datos.path("rol").asString()));
    }

    private String firmar(String contenido) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(clave, "HmacSHA256"));
            return enBase64(mac.doFinal(contenido.getBytes(UTF_8)));
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException(e);
        }
    }

    private static String enBase64(byte[] datos) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(datos);
    }

    private static boolean iguales(String una, String otra) {
        return MessageDigest.isEqual(una.getBytes(UTF_8), otra.getBytes(UTF_8));
    }

    private JsonNode abrir(String parte) throws JacksonException {
        return json.readTree(Base64.getUrlDecoder().decode(parte));
    }
}
