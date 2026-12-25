package integral.taller.veredicto;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import tools.jackson.databind.json.JsonMapper;

class ComparadorTest {

    private static Veredicto comparar(String esperado, String obtenido) {
        var json = new JsonMapper();
        return Comparador.comparar(json.readTree(esperado), json.readTree(obtenido));
    }

    @ParameterizedTest
    @CsvSource(delimiter = '|', quoteCharacter = '\0', textBlock = """
            [{"a":1,"b":true}]  | [{"b":true,"a":1}]
            [{"precio":20}]     | [{"precio":20.00}]
            [{"tallas":["S"]}]  | [{"tallas":["S"]}]
            """)
    void apruebaLosMismosDatos(String esperado, String obtenido) {
        assertThat(comparar(esperado, obtenido).resultado()).isEqualTo(Resultado.APROBADO);
    }

    @ParameterizedTest
    @CsvSource(delimiter = '|', quoteCharacter = '\0', textBlock = """
            [{"a":1}]       | [{"a":2}]
            [{"a":1}]       | [{"a":"1"}]
            [{"a":1}]       | [{"a":1,"b":2}]
            [{"a":1}]       | []
            [1,2]           | [2,1]
            """)
    void rechazaDatosDistintos(String esperado, String obtenido) {
        assertThat(comparar(esperado, obtenido).resultado()).isEqualTo(Resultado.FALLO);
    }

    @Test
    void cadaCasoDeUnaTablaDiceSiPasa() {
        assertThat(comparar("""
                [{"caso":"Taza","entra":true},{"caso":"Precio negativo","entra":false},{"caso":"Vacío","entra":false}]""", """
                [{"caso":"Taza","entra":true},{"caso":"Precio negativo","entra":true},{"caso":"Vacío","entra":false}]""").detalle())
                .isEqualTo("""
                        ✔ Taza
                        ✘ Precio negativo · entra: se esperaba false y se obtuvo true
                        ✔ Vacío""");
    }

    @Test
    void unDocumentoSoloEnsenaLoQueDifiere() {
        assertThat(comparar("""
                {"catalogo":[{"nombre":"Camiseta","tallas":["S","M"]},{"nombre":"Libro","detalle":{"autor":"Ana","paginas":320}}],"conM":["Camiseta"]}""", """
                {"catalogo":[{"nombre":"Camiseta","tallas":["S"]},{"nombre":"Libro","precio":1,"detalle":{"autor":"Ana"}}],"conM":["Camiseta"]}""").detalle())
                .isEqualTo("""
                        ✘ catalogo · Camiseta · tallas: se esperaba ["S","M"] y se obtuvo ["S"]
                        ✘ catalogo · Libro · detalle · paginas: falta, se esperaba 320
                        ✘ catalogo · Libro · precio: sobra
                        ✔ conM""");
    }

    @ParameterizedTest
    @CsvSource(delimiter = '|', quoteCharacter = '\0', textBlock = """
            [{"a":1},{"a":2}]   | [{"a":1}]         | ✘ resultado: se esperaban 2 elementos y hay 1: [{"a":1}]
            [{"a":1},{"a":2}]   | [{"a":1},{"a":3}] | ✔ fila 1~✘ fila 2 · a: se esperaba 2 y se obtuvo 3
            ["mesa"]            | ["silla"]         | ✘ resultado: se esperaba ["mesa"] y se obtuvo ["silla"]
            [{"a":1}]           | {"a":1}           | ✘ resultado: se esperaba [{"a":1}] y se obtuvo {"a":1}
            {"a":1}             | [1]               | ✘ resultado: se esperaba {"a":1} y se obtuvo [1]
            ["mesa"]            | ["mesa"]          | ✔ resultado
            []                  | []                | ✔ resultado
            """)
    void explicaCadaForma(String esperado, String obtenido, String detalle) {
        assertThat(comparar(esperado, obtenido).detalle()).isEqualTo(detalle.replace('~', '\n'));
    }
}
