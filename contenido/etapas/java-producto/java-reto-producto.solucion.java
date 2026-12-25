import java.math.BigDecimal;
import java.math.RoundingMode;

public class Producto {
    private final String nombre;
    private final BigDecimal precio;

    public Producto(String nombre, BigDecimal precio) {
        if (nombre == null || nombre.isBlank()) {
            throw new IllegalArgumentException("El producto necesita un nombre");
        }
        if (precio.signum() < 0) {
            throw new IllegalArgumentException("El precio no puede ser negativo");
        }
        this.nombre = nombre;
        this.precio = precio;
    }

    public String nombre() {
        return nombre;
    }

    public BigDecimal precio() {
        return precio;
    }

    public Producto conDescuento(int porcentaje) {
        BigDecimal rebajado = precio
                .multiply(BigDecimal.valueOf(100 - porcentaje))
                .divide(BigDecimal.valueOf(100))
                .setScale(2, RoundingMode.HALF_UP);
        return new Producto(nombre, rebajado);
    }
}
