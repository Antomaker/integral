import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

import jakarta.servlet.ServletException;
import java.util.logging.LogManager;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class Prueba {
    private static final String BUENO = "{\"clienteId\":1,\"lineas\":[{\"productoId\":1,\"cantidad\":2}]}";
    private static RuntimeException lanzara;
    private static int llamadas;

    static void probar() throws Exception {
        LogManager.getLogManager().reset(); // los registros de Spring taparían el resultado
        Tienda tienda = pedido -> {
            llamadas++;
            if (lanzara != null) {
                throw lanzara;
            }
            return 7L;
        };
        MockMvc web = MockMvcBuilders.standaloneSetup(new PedidosController(tienda)).setControllerAdvice(new Errores()).build();

        Comprobar.igual("un pedido correcto responde 201", 201, pedir(web, BUENO).getStatus());
        Comprobar.igual("y llega a la tienda", 1, llamadas);

        rechaza(web, "sin clienteId", "{\"lineas\":[{\"productoId\":1,\"cantidad\":2}]}");
        rechaza(web, "sin líneas", "{\"clienteId\":1,\"lineas\":[]}");
        rechaza(web, "una línea con cantidad 0", "{\"clienteId\":1,\"lineas\":[{\"productoId\":1,\"cantidad\":2},{\"productoId\":2,\"cantidad\":0}]}");
        rechaza(web, "una línea sin producto", "{\"clienteId\":1,\"lineas\":[{\"cantidad\":2}]}");
        rechaza(web, "un JSON cortado a la mitad", "{\"clienteId\":1,\"lin");

        traduce(web, 404, new NoExiste("el cliente 1"), "No existe el cliente 1");
        traduce(web, 409, new SinExistencias("Taza"), "No quedan existencias de Taza");
        String cuerpo = traduce(web, 500, new IllegalStateException("jdbc:postgresql://10.0.0.5/tienda no responde"), "Error interno");
        Comprobar.igual("el 500 no enseña la dirección de la base", false, cuerpo.contains("jdbc"));
    }

    private static void rechaza(MockMvc web, String caso, String json) throws Exception {
        int antes = llamadas;
        Comprobar.igual(caso + " responde 400", 400, pedir(web, json).getStatus());
        Comprobar.igual(caso + " no llega a la tienda", antes, llamadas);
    }

    private static String traduce(MockMvc web, int codigo, RuntimeException fallo, String detalle) throws Exception {
        lanzara = fallo;
        String caso = fallo.getClass().getSimpleName();
        MockHttpServletResponse respuesta = pedir(web, BUENO);
        Comprobar.igual(caso + " responde " + codigo, codigo, respuesta.getStatus());
        Comprobar.igual(caso + " lleva «" + detalle + "» en detail", true, respuesta.getContentAsString().contains("\"detail\":\"" + detalle + "\""));
        lanzara = null;
        return respuesta.getContentAsString();
    }

    private static MockHttpServletResponse pedir(MockMvc web, String json) throws Exception {
        try {
            return web.perform(post("/pedidos").contentType(MediaType.APPLICATION_JSON).characterEncoding("UTF-8").content(json)).andReturn().getResponse();
        } catch (ServletException nadieLaAtrapa) { // lo que el cliente vería como un 500 sin explicar
            MockHttpServletResponse respuesta = new MockHttpServletResponse();
            respuesta.setStatus(500);
            return respuesta;
        }
    }
}
