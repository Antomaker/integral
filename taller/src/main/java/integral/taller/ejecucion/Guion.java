package integral.taller.ejecucion;

import static java.nio.charset.StandardCharsets.UTF_8;

import integral.taller.veredicto.Salida;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Base64;
import java.util.List;
import java.util.concurrent.TimeUnit;

/**
 * Ejecuta un guion de sh dentro de un contenedor. El guion viaja por la entrada estándar y el código ajeno va dentro
 * en base64: así no hay comillas que escapar ni forma de que ese código altere el guion.
 */
final class Guion {

    private static final String ARRANCADO = "__taller_arrancado__\n";
    private static final int LIMITE_SEGUNDOS = 40;

    private Guion() {}

    static String comoArchivo(String contenido, String ruta) {
        String base64 = Base64.getEncoder().encodeToString(contenido.getBytes(UTF_8));
        return "echo " + base64 + " | base64 -d > " + ruta + "\n";
    }

    static Salida ejecutar(List<String> destino, String guion) {
        try {
            Path entrada = Files.createTempFile("taller", ".sh");
            Path salida = Files.createTempFile("taller", ".txt");
            try {
                Files.writeString(entrada, "echo " + ARRANCADO + guion);
                return lanzar(destino, entrada, salida);
            } finally {
                Files.delete(entrada);
                Files.delete(salida);
            }
        } catch (IOException e) {
            throw new TallerNoDisponible("No se pudo usar Docker: " + e.getMessage(), e);
        }
    }

    private static Salida lanzar(List<String> destino, Path entrada, Path salida) throws IOException {
        Process proceso = new ProcessBuilder(destino)
                .redirectInput(entrada.toFile())
                .redirectOutput(salida.toFile())
                .redirectErrorStream(true)
                .start();
        if (!termina(proceso)) {
            throw new TallerNoDisponible("Docker no respondió a tiempo.");
        }
        String texto = Files.readString(salida);
        if (!texto.startsWith(ARRANCADO)) {
            throw new TallerNoDisponible(texto.strip());
        }
        return new Salida(proceso.exitValue(), texto.substring(ARRANCADO.length()));
    }

    /** Los límites de cada reto los pone el guion; este solo evita esperar para siempre a un Docker colgado. */
    private static boolean termina(Process proceso) {
        try {
            return proceso.waitFor(LIMITE_SEGUNDOS, TimeUnit.SECONDS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return false;
        } finally {
            proceso.destroyForcibly();
        }
    }
}
