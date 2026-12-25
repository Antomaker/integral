import java.math.BigDecimal;
import java.math.RoundingMode;

public class Producto {
    private final String nombre;
    private final BigDecimal precio;

    public Producto(String nombre, BigDecimal precio) {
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
        return this;
    }
}
