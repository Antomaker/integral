package integral.taller.veredicto;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class LecturaMongoTest {

    private static Veredicto leer(int codigo, String texto) {
        return LecturaMongo.leer(new Salida(codigo, texto), "MARCA", new JsonMapper().readTree("[{\"n\":1}]"));
    }

    @Test
    void comparaLoQueSigueALaMarca() {
        assertThat(leer(0, "un print\nMARCA\n[{\"n\":1}]\n").resultado()).isEqualTo(Resultado.APROBADO);
        assertThat(leer(0, "MARCA\n[]\n").resultado()).isEqualTo(Resultado.FALLO);
    }

    @Test
    void siNoLlegaALaMarcaElCodigoNoEjecuta() {
        assertThat(leer(1, "{\n  \"message\": \"Unexpected token \\\"(\\\"\",\n  \"stack\": \"…\"\n}"))
                .isEqualTo(new Veredicto(Resultado.NO_EJECUTA, "Unexpected token \"(\""));
    }

    @Test
    void siFallaLaComprobacionEsFallo() {
        assertThat(leer(1, "MARCA\n{ \"message\": \"falta la colección\" }"))
                .isEqualTo(new Veredicto(Resultado.FALLO, "falta la colección"));
    }

    @Test
    void unErrorSinMensajeSeEnsenaEntero() {
        assertThat(leer(1, "algo raro\n").detalle()).isEqualTo("algo raro");
    }

    @Test
    void avisaDelTiempo() {
        assertThat(leer(124, "MARCA").resultado()).isEqualTo(Resultado.TIEMPO);
    }
}
