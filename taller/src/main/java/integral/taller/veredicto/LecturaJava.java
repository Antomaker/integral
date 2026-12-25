package integral.taller.veredicto;

/** Traduce lo que dejó el contenedor de Java a un veredicto. */
public final class LecturaJava {

    public static final int NO_COMPILA = 10;
    private static final String TIEMPO = "Tu programa no terminó en 5 segundos. ¿Hay un bucle que no acaba?";
    private static final String SIN_MARCA = "El programa terminó antes de completar las comprobaciones.";

    private LecturaJava() {}

    /** La marca solo se imprime cuando pasan todas las comprobaciones: un System.exit(0) no aprueba. */
    public static Veredicto leer(Salida salida, String marca) {
        String texto = salida.texto().strip();
        if (salida.agotoElTiempo()) {
            return new Veredicto(Resultado.TIEMPO, TIEMPO);
        }
        if (salida.codigo() == NO_COMPILA) {
            return new Veredicto(Resultado.NO_EJECUTA, texto);
        }
        if (salida.codigo() != 0) {
            return new Veredicto(Resultado.FALLO, texto);
        }
        return texto.endsWith(marca)
                ? new Veredicto(Resultado.APROBADO, texto.substring(0, texto.length() - marca.length()).strip())
                : new Veredicto(Resultado.FALLO, (texto + "\n" + SIN_MARCA).strip());
    }
}
