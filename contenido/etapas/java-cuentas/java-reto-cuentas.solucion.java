import java.util.Set;

record Pedido(long id, long cliente, boolean archivado) {}

public abstract sealed class Cuenta permits Visitante, Cliente, Empleado {
    private final String nombre;

    Cuenta(String nombre) {
        if (nombre == null || nombre.isBlank()) {
            throw new IllegalArgumentException("La cuenta necesita un nombre");
        }
        this.nombre = nombre;
    }

    public String nombre() {
        return nombre;
    }

    public final boolean puedeVer(Pedido pedido) {
        return !pedido.archivado() && leCorresponde(pedido);
    }

    abstract boolean leCorresponde(Pedido pedido);

    public static String saludo(Cuenta cuenta) {
        return switch (cuenta) {
            case Visitante v -> "Entra en tu cuenta";
            case Cliente c -> "Hola, " + c.nombre();
            case Empleado e -> e.nombre() + " · " + e.cuantosPermisos() + " permisos";
        };
    }
}

final class Visitante extends Cuenta {
    Visitante() {
        super("visitante");
    }

    @Override
    boolean leCorresponde(Pedido pedido) {
        return false;
    }
}

final class Cliente extends Cuenta {
    private final long id;

    Cliente(String nombre, long id) {
        super(nombre);
        this.id = id;
    }

    @Override
    boolean leCorresponde(Pedido pedido) {
        return pedido.cliente() == id;
    }
}

final class Empleado extends Cuenta {
    private final Set<String> permisos;

    Empleado(String nombre, Set<String> permisos) {
        super(nombre);
        this.permisos = Set.copyOf(permisos);
    }

    int cuantosPermisos() {
        return permisos.size();
    }

    @Override
    boolean leCorresponde(Pedido pedido) {
        return permisos.contains("pedidos:leer");
    }
}
