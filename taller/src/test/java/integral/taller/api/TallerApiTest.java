package integral.taller.api;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;
import tools.jackson.databind.json.JsonMapper;

/** Usa el taller como lo usa la web, contra los contenedores reales. */
@SpringBootTest
@AutoConfigureMockMvc
class TallerApiTest {

    private static final String APP = "http://localhost:5173";
    private static final String PRUEBAS = """
            class Prueba {
                static void probar() {
                    Comprobar.igual("la suma", 5, new Suma().sumar(2, 3));
                    Comprobar.lanza("rechaza negativos", IllegalArgumentException.class, () -> new Suma().sumar(-1, 1));
                }
            }
            """;
    private static final String BUENA = """
            public class Suma {
                public int sumar(int a, int b) {
                    if (a < 0) throw new IllegalArgumentException();
                    return a + b;
                }
            }
            """;

    @Autowired
    private MockMvcTester mvc;

    private MvcTestResult enviar(String ruta, String origen, Map<String, Object> cuerpo) {
        return mvc.post().uri(ruta).header(HttpHeaders.ORIGIN, origen)
                .contentType(MediaType.APPLICATION_JSON)
                .content(new JsonMapper().writeValueAsString(cuerpo))
                .exchange();
    }

    private MvcTestResult java(String codigo) {
        return enviar("/api/java", APP, Map.of("clase", "Suma", "codigo", codigo, "pruebas", PRUEBAS));
    }

    private MvcTestResult sql(String codigo) {
        return enviar("/api/sql", APP, Map.of("codigo", codigo,
                "comprobacion", "insert into t values (2.50); select sum(n) as total, count(*) as filas from t",
                "esperado", new Object[] {Map.of("total", 4.5, "filas", 2)}));
    }

    private MvcTestResult mongo(String codigo) {
        return enviar("/api/mongo", APP, Map.of("codigo", codigo,
                "comprobacion", "db.t.find({}, {_id: 0}).toArray()",
                "esperado", new Object[] {Map.of("n", "niño \"a\"")}));
    }

    private static void esVeredicto(MvcTestResult respuesta, String resultado, String detalle) {
        assertThat(respuesta).hasStatusOk();
        assertThat(respuesta).bodyJson().extractingPath("$.resultado").isEqualTo(resultado);
        assertThat(respuesta).bodyJson().extractingPath("$.detalle").asString().contains(detalle);
    }

    @Test
    void javaCorrectoAprueba() {
        esVeredicto(java(BUENA), "aprobado", "✔ rechaza negativos");
    }

    @Test
    void javaQueNoCompilaNuncaAprueba() {
        esVeredicto(java("// sumar(int a, int b) return a + b"), "no-ejecuta", "file does not contain class Suma");
    }

    @Test
    void javaIncorrectoFallaYDiceQueEsperaba() {
        esVeredicto(java(BUENA.replace("a + b", "a - b")), "fallo", "se esperaba «5» y se obtuvo «-1»");
    }

    @Test
    void losAvisosDeLasBibliotecasNoTapanElResultado() {
        MvcTestResult respuesta = java(BUENA.replace("return a + b;", """
                org.slf4j.LoggerFactory.getLogger("suma");
                org.mockito.Mockito.mock(Runnable.class);
                return a + b;
                """));
        assertThat(respuesta).bodyJson().extractingPath("$.detalle").isEqualTo("✔ la suma\n✔ rechaza negativos");
    }

    @Test
    void salirDelProgramaNoAprueba() {
        esVeredicto(java(BUENA.replace("return a + b", "System.exit(0); return 0")), "fallo", "terminó antes");
    }

    @Test
    void unBucleInfinitoAgotaElTiempo() {
        esVeredicto(java(BUENA.replace("return a + b;", "while (true) {}")), "tiempo", "bucle");
    }

    @Test
    void elCodigoNoTieneRed() {
        String conRed = BUENA.replace("return a + b;", """
                try (var s = new java.net.Socket("1.1.1.1", 80)) { return 5; }
                catch (java.io.IOException e) { throw new RuntimeException("sin red: " + e.getMessage()); }
                """);
        esVeredicto(java(conRed), "fallo", "sin red");
    }

    @Test
    void sqlComparaDatos() {
        esVeredicto(sql("create table t (n numeric); insert into t values (2)"), "aprobado", "✔");
        esVeredicto(sql("create table t (n numeric)"), "fallo", "se esperaba");
        esVeredicto(sql("select 1"), "fallo", "\"t\" does not exist");
        esVeredicto(sql("crear tabla"), "no-ejecuta", "syntax error");
        esVeredicto(sql("select pg_sleep(10)"), "tiempo", "3 segundos");
    }

    @Test
    void unaTransaccionAbiertaNoDejaRestos() {
        esVeredicto(sql("begin; create table t (n numeric); insert into t values (2)"), "aprobado", "✔");
        esVeredicto(sql("begin; crear tabla"), "no-ejecuta", "syntax error");
    }

    @Test
    void mongoComparaDocumentos() {
        esVeredicto(mongo("print('hola'); db.t.insertOne({n: 'niño \"a\"'})"), "aprobado", "niño");
        esVeredicto(mongo("db.t.insertOne({n: 'otro'})"), "fallo", "otro");
        esVeredicto(mongo("db.t.insertOne({n: "), "no-ejecuta", "Unexpected token");
    }

    @Test
    void otraPaginaNoPuedeEjecutarCodigo() {
        Map<String, Object> reto = Map.of("clase", "Suma", "codigo", BUENA, "pruebas", PRUEBAS);
        assertThat(enviar("/api/java", "https://otra.example", reto)).hasStatus(403);
        assertThat(mvc.post().uri("/api/java")).hasStatus(403);
    }

    @Test
    void elNombreDeClaseNoPuedeColarOrdenes() {
        assertThat(enviar("/api/java", APP, Map.of("clase", "A; rm -rf x", "codigo", "x", "pruebas", "x")))
                .hasStatus(400);
    }
}
