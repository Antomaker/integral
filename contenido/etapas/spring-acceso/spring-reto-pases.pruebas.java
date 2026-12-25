import static java.nio.charset.StandardCharsets.UTF_8;

import java.util.Base64;
import java.util.Optional;

class Prueba {
    static void probar() {
        Pases pases = new Pases("una-clave-larga-que-solo-conoce-el-servidor");
        Sesion ana = new Sesion(7, "CLIENTE");
        String token = pases.emitir(ana, 1000);

        Comprobar.igual("un token recién hecho dice quién es", Optional.of(ana), pases.leer(token, 1000));
        Comprobar.igual("en el segundo 1899 todavía vale", Optional.of(ana), pases.leer(token, 1899));
        Comprobar.igual("en el 1900 ha caducado", Optional.empty(), pases.leer(token, 1900));

        String[] partes = token.split("\\.");
        String jefa = base64("{\"sub\":7,\"rol\":\"ADMIN\",\"exp\":1900}");
        Comprobar.igual("cambiar el rol rompe la firma", Optional.empty(), pases.leer(partes[0] + "." + jefa + "." + partes[2], 1000));
        Comprobar.igual("quitar la firma no sirve", Optional.empty(), pases.leer(base64("{\"alg\":\"none\"}") + "." + jefa + ".", 1000));
        Comprobar.igual("una firma inventada tampoco", Optional.empty(), pases.leer(partes[0] + "." + jefa + ".abc", 1000));
        Comprobar.igual("un token firmado con otra clave no vale", Optional.empty(), pases.leer(new Pases("otra-clave-distinta-y-tambien-bien-larga").emitir(ana, 1000), 1000));
        Comprobar.igual("un texto cualquiera no vale, y no lanza nada", Optional.empty(), pases.leer("hola", 1000));
        Comprobar.igual("un token vacío tampoco", Optional.empty(), pases.leer("", 1000));
        Comprobar.igual("ni tres partes sin sentido", Optional.empty(), pases.leer("a.b.c", 1000));
    }

    private static String base64(String datos) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(datos.getBytes(UTF_8));
    }
}
