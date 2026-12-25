import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

/** El taller pone aquí el controlador correcto y, después, otros con un fallo escondido. */
class Taller {
    static Object controlador;
}

public class ProductosApiTest {
    private final MockMvc web = MockMvcBuilders.standaloneSetup(Taller.controlador).build();

    @Test
    void laTazaSePuedeVer() throws Exception {
        web.perform(get("/productos/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nombre").value("Taza"));
    }

    @Test
    void noSeEnsenaLoQueCuestaALaTienda() throws Exception {
        web.perform(get("/productos/1"))
                .andExpect(jsonPath("$.coste").doesNotExist());
    }

    @Test
    void unProductoQueNoExisteEsUn404() throws Exception {
        web.perform(get("/productos/999"))
                .andExpect(status().isNotFound());
    }

    @Test
    void crearContesta201ConLaDireccion() throws Exception {
        web.perform(post("/productos").contentType(MediaType.APPLICATION_JSON).content("{\"nombre\":\"Vaso\",\"precio\":4.5}"))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", "/productos/3"));
    }

    @Test
    void unPrecioNegativoSeRechaza() throws Exception {
        web.perform(post("/productos").contentType(MediaType.APPLICATION_JSON).content("{\"nombre\":\"Vaso\",\"precio\":-1}"))
                .andExpect(status().isBadRequest());
    }
}
