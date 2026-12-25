package integral.taller.ejecucion;

/** Falla la infraestructura, no quien aprende: nunca cuenta como intento. */
public class TallerNoDisponible extends RuntimeException {

    private static final long serialVersionUID = 1L;

    public TallerNoDisponible(String motivo, Throwable causa) {
        super(motivo, causa);
    }

    public TallerNoDisponible(String motivo) {
        super(motivo);
    }
}
