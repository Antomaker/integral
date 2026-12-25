package integral.taller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.DynamicTest.dynamicTest;

import integral.taller.ejecucion.EjecutorJava;
import integral.taller.ejecucion.EjecutorMongo;
import integral.taller.ejecucion.EjecutorSql;
import integral.taller.veredicto.Resultado;
import integral.taller.veredicto.Veredicto;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.stream.Stream;
import org.junit.jupiter.api.DynamicTest;
import org.junit.jupiter.api.TestFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import tools.jackson.databind.json.JsonMapper;

/** Cada reto de contenido/ se puede resolver, y su código inicial todavía no lo resuelve. */
@SpringBootTest
class ContenidoTest {

    private static final Path ETAPAS = Path.of("../contenido/etapas");
    private static final JsonMapper JSON = new JsonMapper();

    @Autowired private EjecutorJava java;
    @Autowired private EjecutorSql sql;
    @Autowired private EjecutorMongo mongo;

    @TestFactory
    Stream<DynamicTest> retos() throws IOException {
        List<Path> soluciones;
        try (Stream<Path> archivos = Files.walk(ETAPAS)) {
            soluciones = archivos.filter(a -> a.getFileName().toString().contains(".solucion.")).toList();
        }
        assertThat(soluciones).isNotEmpty();
        return soluciones.stream().flatMap(solucion -> Stream.of(
                dynamicTest("la solución aprueba: " + solucion.getFileName(),
                        () -> assertThat(evaluar(solucion, "solucion")).extracting(Veredicto::resultado)
                                .isEqualTo(Resultado.APROBADO)),
                dynamicTest("el código inicial no aprueba: " + solucion.getFileName(),
                        () -> assertThat(evaluar(solucion, "inicial")).extracting(Veredicto::resultado)
                                .isEqualTo(Resultado.FALLO))));
    }

    private Veredicto evaluar(Path solucion, String parte) throws IOException {
        String[] nombre = solucion.getFileName().toString().split("\\.");
        String reto = nombre[0];
        String extension = nombre[2];
        Path carpeta = solucion.getParent();
        String codigo = Files.readString(carpeta.resolve(reto + "." + parte + "." + extension));
        if ("java".equals(extension)) {
            return java.evaluar(clase(carpeta, reto), codigo, Files.readString(carpeta.resolve(reto + ".pruebas.java")));
        }
        String comprobacion = Files.readString(carpeta.resolve(reto + ".comprobacion." + extension));
        var esperado = JSON.readTree(Files.readString(carpeta.resolve(reto + ".esperado.json")));
        return "sql".equals(extension)
                ? sql.evaluar(codigo, comprobacion, esperado)
                : mongo.evaluar(codigo, comprobacion, esperado);
    }

    private static String clase(Path carpeta, String reto) throws IOException {
        for (var actividad : JSON.readTree(Files.readString(carpeta.resolve("actividades.json")))) {
            if (reto.equals(actividad.path("id").asString())) {
                return actividad.path("clase").asString();
            }
        }
        throw new IllegalStateException("No hay ficha para " + reto);
    }
}
