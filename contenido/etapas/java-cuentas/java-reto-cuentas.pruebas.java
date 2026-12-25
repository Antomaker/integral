import java.lang.reflect.Modifier;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

class Prueba {
    private static final Pedido DE_ANA = new Pedido(1, 7, false);
    private static final Pedido DE_OTRO = new Pedido(2, 8, false);
    private static final Pedido ARCHIVADO = new Pedido(3, 7, true);

    static void probar() throws Exception {
        Cuenta visitante = new Visitante();
        Cuenta ana = new Cliente("Ana", 7);
        Cuenta luis = new Empleado("Luis", Set.of("pedidos:leer", "productos:editar"));
        Cuenta eva = new Empleado("Eva", Set.of("productos:editar"));

        Comprobar.igual("un visitante no ve pedidos", false, visitante.puedeVer(DE_ANA));
        Comprobar.igual("Ana ve su pedido", true, ana.puedeVer(DE_ANA));
        Comprobar.igual("Ana no ve el de otra persona", false, ana.puedeVer(DE_OTRO));
        Comprobar.igual("un empleado con «pedidos:leer» ve cualquiera", true, luis.puedeVer(DE_OTRO));
        Comprobar.igual("un empleado sin «pedidos:leer» no ve ninguno", false, eva.puedeVer(DE_ANA));
        for (Cuenta cuenta : List.of(visitante, ana, luis)) {
            Comprobar.igual("un pedido archivado no lo ve: " + cuenta.nombre(), false, cuenta.puedeVer(ARCHIVADO));
        }

        Set<String> prestado = new HashSet<>(Set.of("productos:editar"));
        Cuenta listo = new Empleado("Leo", prestado);
        prestado.add("pedidos:leer");
        Comprobar.igual("añadir un permiso al conjunto prestado no da acceso", false, listo.puedeVer(DE_ANA));

        Comprobar.igual("nombre del visitante", "visitante", visitante.nombre());
        Comprobar.lanza("rechaza un nombre en blanco", IllegalArgumentException.class, () -> new Cliente("  ", 7));
        Comprobar.lanza("rechaza un nombre null, también en empleados", IllegalArgumentException.class, () -> new Empleado(null, Set.of()));

        Comprobar.igual("saludo al visitante", "Entra en tu cuenta", Cuenta.saludo(visitante));
        Comprobar.igual("saludo al cliente", "Hola, Ana", Cuenta.saludo(ana));
        Comprobar.igual("saludo al empleado", "Luis · 2 permisos", Cuenta.saludo(luis));

        Comprobar.igual("Cuenta no se puede crear a secas", true, Modifier.isAbstract(Cuenta.class.getModifiers()));
        Comprobar.igual("la familia está cerrada", true, Cuenta.class.isSealed());
        Comprobar.igual("solo heredan las tres", 3, Cuenta.class.getPermittedSubclasses().length);
        for (Class<?> hija : List.of(Visitante.class, Cliente.class, Empleado.class)) {
            Comprobar.igual("nadie hereda de " + hija.getSimpleName(), true, Modifier.isFinal(hija.getModifiers()));
        }
        int puedeVer = Cuenta.class.getDeclaredMethod("puedeVer", Pedido.class).getModifiers();
        Comprobar.igual("ninguna hija puede cambiar puedeVer", true, Modifier.isFinal(puedeVer));
    }
}
