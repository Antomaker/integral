import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

interface Reloj {
    long ahora();
}

public class Intentos {
    private final int maximo;
    private final long ventana;
    private final Reloj reloj;

    public Intentos(int maximo, long ventana, Reloj reloj) {
        this.maximo = maximo;
        this.ventana = ventana;
        this.reloj = reloj;
    }

    public boolean puede(String quien) {
        return true;
    }

    public void fallo(String quien) {
    }

    public void acierto(String quien) {
    }
}
