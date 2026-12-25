/** Arranca la Prueba del reto. Imprime la marca solo si no falla ninguna comprobación. */
class Lanzador {
    public static void main(String[] args) {
        try {
            Prueba.probar();
        } catch (Throwable fallo) {
            System.out.println("✘ " + (fallo instanceof AssertionError ? fallo.getMessage() : "Tu código lanzó " + fallo));
            System.exit(20);
        }
        System.out.println(args[0]);
        System.exit(0);
    }
}
