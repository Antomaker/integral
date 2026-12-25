import java.util.List;

class Prueba {
    static void probar() {
        Cola cola = new Cola(3);
        Comprobar.igual("vacía, no hay espera", 0, cola.segundosDeEspera(2));
        Comprobar.igual("cabe el primero", true, cola.meter("p1"));
        Comprobar.igual("con 1 pedido a 2 por segundo, 1 segundo", 1, cola.segundosDeEspera(2));
        cola.meter("p2");
        Comprobar.igual("con 2, sigue siendo 1", 1, cola.segundosDeEspera(2));
        Comprobar.igual("cabe el tercero", true, cola.meter("p3"));
        Comprobar.igual("con 3, son 2", 2, cola.segundosDeEspera(2));
        Comprobar.igual("el cuarto no cabe", false, cola.meter("p4"));
        Comprobar.igual("reintentar p2 con la cola llena: ya está apuntado", true, cola.meter("p2"));

        Comprobar.igual("salen los 2 primeros, en orden", List.of("p1", "p2"), cola.sacar(2));
        Comprobar.igual("ahora p4 sí cabe", true, cola.meter("p4"));
        Comprobar.igual("se piden 10 y salen los que hay, sin repetidos", List.of("p3", "p4"), cola.sacar(10));
        Comprobar.igual("de una cola vacía no sale nadie", List.of(), cola.sacar(5));
        Comprobar.igual("p1 ya salió: si vuelve, es otro", true, cola.meter("p1"));
        Comprobar.igual("y se apunta", List.of("p1"), cola.sacar(1));
    }
}
