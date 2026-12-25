import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.logging.LogManager;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

class Prueba {
    static void probar() throws Exception {
        LogManager.getLogManager().reset(); // los registros de Spring taparían el resultado
        MockMvc tienda = MockMvcBuilders.standaloneSetup(new ProductosController(new EnMemoria())).build();

        MockHttpServletResponse taza = pedir(tienda, get("/productos/1"));
        Comprobar.igual("GET /productos/1 responde 200", 200, taza.getStatus());
        Comprobar.igual("y trae el nombre", "Taza", leer(taza).path("nombre").asString());
        Comprobar.igual("sin enseñar cuánto le cuesta a la tienda", false, taza.getContentAsString().contains("coste"));
        Comprobar.igual("GET /productos/999 responde 404", 404, pedir(tienda, get("/productos/999")).getStatus());

        MockHttpServletResponse todos = pedir(tienda, get("/productos"));
        Comprobar.igual("GET /productos responde 200 aunque no lleve texto", 200, todos.getStatus());
        Comprobar.igual("y devuelve los 2 productos", 2, leer(todos).size());
        Comprobar.igual("la lista tampoco enseña el coste", false, todos.getContentAsString().contains("coste"));
        Comprobar.igual("GET /productos?texto=Pla solo devuelve el plato", "Plato", leer(pedir(tienda, get("/productos?texto=Pla"))).path(0).path("nombre").asString());

        MockHttpServletResponse creado = pedir(tienda, post("/productos").contentType(MediaType.APPLICATION_JSON).content("{\"nombre\":\"Vaso\",\"precio\":4.5}"));
        Comprobar.igual("POST /productos responde 201", 201, creado.getStatus());
        Comprobar.igual("con la dirección del nuevo en Location", "/productos/3", creado.getHeader("Location"));
        Comprobar.igual("y el producto ya con su id", 3L, leer(creado).path("id").asLong());
        Comprobar.igual("el vaso se ha guardado", 200, pedir(tienda, get("/productos/3")).getStatus());
    }

    private static MockHttpServletResponse pedir(MockMvc tienda, MockHttpServletRequestBuilder peticion) throws Exception {
        return tienda.perform(peticion.characterEncoding("UTF-8")).andReturn().getResponse();
    }

    private static JsonNode leer(MockHttpServletResponse respuesta) throws Exception {
        return new JsonMapper().readTree(respuesta.getContentAsString());
    }

    private static class EnMemoria implements Catalogo {
        private final List<Producto> productos = new ArrayList<>(List.of(
                new Producto(1L, "Taza", new BigDecimal("19.90"), new BigDecimal("7")), new Producto(2L, "Plato", new BigDecimal("12"), new BigDecimal("3"))));

        @Override
        public Optional<Producto> buscar(Long id) {
            return productos.stream().filter(p -> p.id().equals(id)).findFirst();
        }

        @Override
        public List<Producto> queContienen(String texto) {
            return productos.stream().filter(p -> p.nombre().contains(texto)).toList();
        }

        @Override
        public Producto guardar(String nombre, BigDecimal precio) {
            Producto nuevo = new Producto(productos.size() + 1L, nombre, precio, BigDecimal.ONE);
            productos.add(nuevo);
            return nuevo;
        }
    }
}
