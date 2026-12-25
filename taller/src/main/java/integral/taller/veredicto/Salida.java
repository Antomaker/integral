package integral.taller.veredicto;

import java.util.Set;

/** Lo que dejó un guion al terminar dentro de su contenedor. */
public record Salida(int codigo, String texto) {

    // timeout devuelve 124 en Debian y 143 en Alpine; 137 si hubo que matar el proceso.
    private static final Set<Integer> CODIGOS_DE_TIEMPO = Set.of(124, 137, 143);

    public boolean agotoElTiempo() {
        return CODIGOS_DE_TIEMPO.contains(codigo);
    }
}
