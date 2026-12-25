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
                .andExpect(status().isOk());
    }
}
