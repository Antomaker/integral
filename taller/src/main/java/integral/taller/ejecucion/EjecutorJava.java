package integral.taller.ejecucion;

import static java.nio.charset.StandardCharsets.UTF_8;

import integral.taller.veredicto.LecturaJava;
import integral.taller.veredicto.Veredicto;
import java.io.IOException;
import java.util.List;
import java.util.UUID;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

/** Compila y prueba una clase en un contenedor de un solo uso, sin red ni permisos. La imagen la prepara herramientas/imagen.mjs. */
@Component
public class EjecutorJava {

    private static final List<String> CONTENEDOR = List.of("docker", "run", "--rm", "-i", "--pull", "never",
            "--network", "none", "--memory", "256m", "--cpus", "2", "--pids-limit", "128",
            "--read-only", "--tmpfs", "/tmp:size=32m", "--workdir", "/tmp", "--user", "65534",
            "--cap-drop", "ALL", "--security-opt", "no-new-privileges", "integral-java", "sh");

    /** Lo que SLF4J, Mockito y Java escriben por su cuenta al cargar: taparía el resultado del alumno. */
    private static final String AVISOS = "^(SLF4J\\(W\\)|Mockito is currently self-attaching|WARNING: (A Java agent|If a serviceability|Dynamic loading)|OpenJDK 64-Bit Server VM warning: Sharing)";

    private final String lanzador = recurso("Lanzador.java");
    private final String comprobar = recurso("Comprobar.java");

    public Veredicto evaluar(String clase, String codigo, String pruebas) {
        String marca = UUID.randomUUID().toString();
        String guion = Guion.comoArchivo(codigo, clase + ".java")
                + Guion.comoArchivo(pruebas, "Prueba.java")
                + Guion.comoArchivo(lanzador, "Lanzador.java")
                + Guion.comoArchivo(comprobar, "Comprobar.java")
                + """
                timeout 20 javac -parameters -cp '.:/bibliotecas/*' -d clases *.java > salida 2>&1 </dev/null || { head -c 20000 salida; exit %d; }
                timeout -k 1 5 java -XX:TieredStopAtLevel=1 -XX:+UseSerialGC -Xmx128m -XX:AOTCache=/bibliotecas.aot -cp '/bibliotecas/*:clases' Lanzador %s > salida 2>&1 </dev/null
                codigo=$?
                grep -vE '%s' salida | tail -c 20000
                exit $codigo
                """.formatted(LecturaJava.NO_COMPILA, marca, AVISOS);
        return LecturaJava.leer(Guion.ejecutar(CONTENEDOR, guion), marca);
    }

    private static String recurso(String nombre) {
        try {
            return new ClassPathResource("java/" + nombre).getContentAsString(UTF_8);
        } catch (IOException e) {
            throw new IllegalStateException("Falta el recurso " + nombre, e);
        }
    }
}
