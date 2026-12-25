class Prueba {
    private static long hora = 100;

    static void probar() {
        Intentos intentos = new Intentos(3, 60, () -> hora);

        Comprobar.igual("quien nunca ha fallado puede probar", true, intentos.puede("ana"));
        intentos.fallo("ana"); // 100
        hora = 130;
        intentos.fallo("ana"); // 130
        Comprobar.igual("con 2 fallos todavía puede", true, intentos.puede("ana"));
        hora = 158;
        intentos.fallo("ana"); // 158
        Comprobar.igual("con 3 fallos ya no", false, intentos.puede("ana"));
        Comprobar.igual("preguntar otra vez no lo cambia", false, intentos.puede("ana"));
        Comprobar.igual("Luis no paga por Ana", true, intentos.puede("luis"));

        hora = 159;
        Comprobar.igual("en el segundo 159 el fallo del 100 todavía cuenta", false, intentos.puede("ana"));
        hora = 160;
        Comprobar.igual("en el 160 ya no: quedan 2", true, intentos.puede("ana"));
        intentos.fallo("ana"); // 160
        Comprobar.igual("un fallo más y vuelve a esperar", false, intentos.puede("ana"));
        hora = 190;
        Comprobar.igual("el del 130 caduca en el 190, por su cuenta", true, intentos.puede("ana"));

        intentos.fallo("ana"); // 190
        intentos.acierto("ana");
        intentos.fallo("ana");
        intentos.fallo("ana");
        Comprobar.igual("acertar olvida los fallos de antes", true, intentos.puede("ana"));
        intentos.acierto("luis");
        Comprobar.igual("acertar sin haber fallado no da error", true, intentos.puede("luis"));
    }
}
