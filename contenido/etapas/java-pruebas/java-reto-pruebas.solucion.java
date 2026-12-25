import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.math.BigDecimal;
import org.junit.jupiter.api.Test;

/** Cuánto cuesta enviar un pedido. Las reglas están en el enunciado. */
interface Envio {
    BigDecimal coste(BigDecimal total);
}

/** El taller pone aquí el envío correcto y, después, otros con un fallo escondido. */
class Taller {
    static Envio envio;
}

public class EnvioTest {
    private final Envio envio = Taller.envio;

    @Test
    void unPedidoPequenoPagaCincoEuros() {
        assertThat(envio.coste(new BigDecimal("20"))).isEqualByComparingTo("5");
    }

    @Test
    void elUltimoCentimoAntesDeCincuentaTodaviaPaga() {
        assertThat(envio.coste(new BigDecimal("49.99"))).isEqualByComparingTo("5");
    }

    @Test
    void desdeCincuentaEurosJustosEsGratis() {
        assertThat(envio.coste(new BigDecimal("50"))).isEqualByComparingTo("0");
    }

    @Test
    void unPedidoGrandeTambienEsGratis() {
        assertThat(envio.coste(new BigDecimal("500"))).isEqualByComparingTo("0");
    }

    @Test
    void unPedidoDeCeroEurosPagaCinco() {
        assertThat(envio.coste(BigDecimal.ZERO)).isEqualByComparingTo("5");
    }

    @Test
    void unTotalNegativoSeRechaza() {
        assertThatThrownBy(() -> envio.coste(new BigDecimal("-1"))).isInstanceOf(IllegalArgumentException.class);
    }
}
