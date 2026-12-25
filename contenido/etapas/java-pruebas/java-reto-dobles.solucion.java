import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

import java.math.BigDecimal;
import org.junit.jupiter.api.Test;

/** El banco. Devuelve false si rechaza el cobro. */
interface Banco {
    boolean cobrar(String cliente, BigDecimal total);
}

interface Correo {
    void enviar(String cliente, String texto);
}

/** Cobra y, si el banco acepta, avisa. Devuelve si el pedido queda confirmado. */
interface Confirmador {
    boolean confirmar(String cliente, BigDecimal total);
}

/** El taller pone aquí el confirmador correcto y, después, otros con un fallo escondido. */
interface Taller {
    Confirmador crear(Banco banco, Correo correo);
}

public class ConfirmadorTest {
    static Taller taller;

    private final Banco banco = mock(Banco.class);
    private final Correo correo = mock(Correo.class);
    private final Confirmador confirmador = taller.crear(banco, correo);

    @Test
    void siElBancoAceptaElPedidoQuedaConfirmado() {
        when(banco.cobrar(any(), any())).thenReturn(true);

        assertThat(confirmador.confirmar("ana", new BigDecimal("30"))).isTrue();
    }

    @Test
    void cobraUnaVezAlClienteYPorSuTotal() {
        when(banco.cobrar(any(), any())).thenReturn(true);

        confirmador.confirmar("ana", new BigDecimal("30"));

        verify(banco, times(1)).cobrar("ana", new BigDecimal("30"));
    }

    @Test
    void siElBancoAceptaAvisaAlCliente() {
        when(banco.cobrar(any(), any())).thenReturn(true);

        confirmador.confirmar("ana", new BigDecimal("30"));

        verify(correo).enviar(eq("ana"), anyString());
    }

    @Test
    void siElBancoRechazaNoHayPedidoNiAviso() {
        when(banco.cobrar(any(), any())).thenReturn(false);

        assertThat(confirmador.confirmar("ana", new BigDecimal("30"))).isFalse();
        verify(correo, never()).enviar(any(), any());
    }
}
