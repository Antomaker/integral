package integral.taller.veredicto;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class LecturaJavaTest {

    private static Veredicto leer(int codigo, String texto) {
        return LecturaJava.leer(new Salida(codigo, texto), "MARCA");
    }

    @Test
    void apruebaSoloSiLaPruebaLlegoAlFinal() {
        assertThat(leer(0, "✔ nombre\nMARCA\n")).isEqualTo(new Veredicto(Resultado.APROBADO, "✔ nombre"));
    }

    @Test
    void salirAntesDeTiempoNoAprueba() {
        var veredicto = leer(0, "✔ nombre\n");
        assertThat(veredicto.resultado()).isEqualTo(Resultado.FALLO);
        assertThat(veredicto.detalle()).contains("✔ nombre", "terminó antes");
    }

    @Test
    void distingueCompilacionDePrueba() {
        assertThat(leer(10, "Producto.java:1: error\n"))
                .isEqualTo(new Veredicto(Resultado.NO_EJECUTA, "Producto.java:1: error"));
        assertThat(leer(20, "✘ precio\n")).isEqualTo(new Veredicto(Resultado.FALLO, "✘ precio"));
    }

    @Test
    void avisaDelTiempo() {
        for (int codigo : new int[] {124, 137, 143}) {
            var veredicto = leer(codigo, "a medias");
            assertThat(veredicto.resultado()).isEqualTo(Resultado.TIEMPO);
            assertThat(veredicto.detalle()).contains("5 segundos");
        }
    }
}
