import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

interface Descuento {
    BigDecimal aplicar(BigDecimal total);
}

class Porcentaje implements Descuento {
    Porcentaje(int porcentaje) {
    }

    @Override
    public BigDecimal aplicar(BigDecimal total) {
        return total;
    }
}

public class Caja {
    public Caja(List<Descuento> descuentos) {
    }

    public BigDecimal cobrar(BigDecimal total) {
        String descuento = "rebajas";
        if (descuento.equals("rebajas")) {
            return total.multiply(new BigDecimal("0.80"));
        } else if (descuento.equals("cupon")) {
            return total.subtract(new BigDecimal("5"));
        }
        return total;
    }
}
