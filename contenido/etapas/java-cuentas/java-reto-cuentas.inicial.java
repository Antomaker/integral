import java.util.Set;

record Pedido(long id, long cliente, boolean archivado) {}

public class Cuenta {
    private final String nombre;

    Cuenta(String nombre) {
        this.nombre = nombre;
    }

    public String nombre() {
        return nombre;
    }

    public boolean puedeVer(Pedido pedido) {
        return true;
    }

    public static String saludo(Cuenta cuenta) {
        return "Hola";
    }
}

class Visitante extends Cuenta {
    Visitante() {
        super("visitante");
    }
}

class Cliente extends Cuenta {
    Cliente(String nombre, long id) {
        super(nombre);
    }
}

class Empleado extends Cuenta {
    Empleado(String nombre, Set<String> permisos) {
        super(nombre);
    }
}
