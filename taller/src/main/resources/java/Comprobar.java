import java.util.Objects;

/** Comprobaciones disponibles en la Prueba de cada reto. */
class Comprobar {
    static void igual(String que, Object esperado, Object obtenido) {
        if (!Objects.equals(esperado, obtenido)) {
            throw new AssertionError(que + ": se esperaba «" + esperado + "» y se obtuvo «" + obtenido + "»");
        }
        System.out.println("✔ " + que);
    }

    static void lanza(String que, Class<? extends Throwable> tipo, Runnable accion) {
        try {
            accion.run();
        } catch (Throwable lanzada) {
            igual(que, tipo.getSimpleName(), lanzada.getClass().getSimpleName());
            return;
        }
        throw new AssertionError(que + ": se esperaba " + tipo.getSimpleName() + " y no se lanzó nada");
    }
}
