import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

interface Descuento {
    BigDecimal aplicar(BigDecimal total);
}

class Porcentaje implements Descuento {
    private final int porcentaje;

    Porcentaje(int porcentaje) {
        if (porcentaje < 0 || porcentaje > 100) {
            throw new IllegalArgumentException("El porcentaje va de 0 a 100");
        }
        this.porcentaje = porcentaje;
    }

    @Override
    public BigDecimal aplicar(BigDecimal total) {
        return total
                .multiply(BigDecimal.valueOf(100 - porcentaje))
                .divide(BigDecimal.valueOf(100))
                .setScale(2, RoundingMode.HALF_UP);
    }
}

public class Caja {
    private final List<Descuento> descuentos;

    public Caja(List<Descuento> descuentos) {
        this.descuentos = List.copyOf(descuentos);
    }

    public BigDecimal cobrar(BigDecimal total) {
        BigDecimal aPagar = total;
        for (Descuento descuento : descuentos) {
            aPagar = descuento.aplicar(aPagar);
        }
        return aPagar.max(BigDecimal.ZERO);
    }
}
