import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

import java.util.Map;
import java.util.Optional;
import java.util.logging.LogManager;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RestController;

class Prueba {
    private static int llamadas;

    static void probar() throws Exception {
        LogManager.getLogManager().reset(); // los registros de Spring taparían el resultado
        Map<String, Sesion> validos = Map.of("de-ana", new Sesion(7, "CLIENTE"), "de-eva", new Sesion(1, "ADMIN"));
        MockMvc web = MockMvcBuilders.standaloneSetup(new TiendaController())
                .addFilters(new Portero(token -> Optional.ofNullable(validos.get(token)))).build();

        Comprobar.igual("GET /productos/1 es público", 200, pedir(web, get("/productos/1")).getStatus());
        corta(web, 401, "GET /mis-pedidos sin token", get("/mis-pedidos"));
        corta(web, 401, "GET /mis-pedidos con un token falso", con("inventado", get("/mis-pedidos")));
        corta(web, 401, "GET /mis-pedidos con la cabecera de otro tipo", get("/mis-pedidos").header("Authorization", "Basic de-ana"));

        MockHttpServletResponse deAna = pedir(web, con("de-ana", get("/mis-pedidos")));
        Comprobar.igual("Ana entra en /mis-pedidos", 200, deAna.getStatus());
        Comprobar.igual("y el controlador sabe que es la 7", "pedidos de 7", deAna.getContentAsString());

        corta(web, 401, "DELETE /productos/1 sin token", delete("/productos/1"));
        corta(web, 401, "GET /admin/ventas sin token", get("/admin/ventas"));
        corta(web, 403, "GET /admin/ventas con el token de Ana", con("de-ana", get("/admin/ventas")));
        Comprobar.igual("Eva, que es ADMIN, entra en /admin/ventas", 200, pedir(web, con("de-eva", get("/admin/ventas"))).getStatus());
    }

    private static void corta(MockMvc web, int codigo, String caso, MockHttpServletRequestBuilder peticion) throws Exception {
        int antes = llamadas;
        Comprobar.igual(caso + " responde " + codigo, codigo, pedir(web, peticion).getStatus());
        Comprobar.igual(caso + " no llega al controlador", antes, llamadas);
    }

    private static MockHttpServletRequestBuilder con(String token, MockHttpServletRequestBuilder peticion) {
        return peticion.header("Authorization", "Bearer " + token);
    }

    private static MockHttpServletResponse pedir(MockMvc web, MockHttpServletRequestBuilder peticion) throws Exception {
        return web.perform(peticion).andReturn().getResponse();
    }

    @RestController
    static class TiendaController {
        @GetMapping("/productos/{id}")
        String producto(@PathVariable Long id) {
            llamadas++;
            return "producto " + id;
        }

        @DeleteMapping("/productos/{id}")
        void borrar(@PathVariable Long id) {
            llamadas++;
        }

        @GetMapping("/mis-pedidos")
        String pedidos(@RequestAttribute(required = false) Long usuario) {
            llamadas++;
            return "pedidos de " + usuario;
        }

        @GetMapping("/admin/ventas")
        String ventas() {
            llamadas++;
            return "ventas";
        }
    }
}
