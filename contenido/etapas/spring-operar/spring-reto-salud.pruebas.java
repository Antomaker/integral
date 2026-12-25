import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

import java.util.List;
import java.util.logging.LogManager;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class Prueba {
    private static final Estado BASE = new Estado("base", true);
    private static final Estado CORREO = new Estado("correo", false);
    private static MockMvc web;

    static void probar() throws Exception {
        LogManager.getLogManager().reset(); // los registros de Spring taparían el resultado
        web = MockMvcBuilders.standaloneSetup(new SaludController(List.of(BASE, CORREO))).build();
        Comprobar.igual("con todo bien, /salud/viva contesta 200", 200, pedir("/salud/viva").getStatus());
        contesta("con todo bien", 200, "{\"lista\":true,\"fallan\":[]}");

        CORREO.modo = "mal";
        contesta("sin correo se puede vender", 200, "{\"lista\":true,\"fallan\":[\"correo\"]}");

        BASE.modo = "mal";
        contesta("sin base y sin correo", 503, "{\"lista\":false,\"fallan\":[\"base\",\"correo\"]}");
        Comprobar.igual("sin base, /salud/viva sigue en 200: reiniciar no la arregla", 200, pedir("/salud/viva").getStatus());

        BASE.modo = "excepcion";
        CORREO.modo = "bien";
        contesta("si la base lanza una excepción", 503, "{\"lista\":false,\"fallan\":[\"base\"]}");
        Comprobar.igual("y /salud/viva tampoco se entera", 200, pedir("/salud/viva").getStatus());

        BASE.modo = "bien";
        contesta("cuando la base vuelve", 200, "{\"lista\":true,\"fallan\":[]}");
    }

    private static void contesta(String caso, int codigo, String cuerpo) throws Exception {
        MockHttpServletResponse respuesta = pedir("/salud/lista");
        Comprobar.igual(caso + ", /salud/lista contesta " + codigo, codigo, respuesta.getStatus());
        Comprobar.igual(caso + ", dice qué falla", cuerpo, respuesta.getContentAsString());
    }

    private static MockHttpServletResponse pedir(String ruta) {
        try {
            return web.perform(get(ruta).characterEncoding("UTF-8")).andReturn().getResponse();
        } catch (Exception e) {
            MockHttpServletResponse respuesta = new MockHttpServletResponse();
            respuesta.setStatus(500); // es lo que contestaría el servidor de verdad
            return respuesta;
        }
    }

    private static class Estado implements Pieza {
        private final String nombre;
        private final boolean imprescindible;
        private String modo = "bien";

        Estado(String nombre, boolean imprescindible) {
            this.nombre = nombre;
            this.imprescindible = imprescindible;
        }

        @Override public String nombre() { return nombre; }
        @Override public boolean imprescindible() { return imprescindible; }

        @Override
        public boolean responde() {
            if (modo.equals("excepcion")) {
                throw new IllegalStateException("No hay conexión");
            }
            return modo.equals("bien");
        }
    }
}
