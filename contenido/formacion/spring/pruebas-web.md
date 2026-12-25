Probar el servicio a solas no dice si la ruta existe, si el JSON sale bien o si un dato malo da `400`. Eso vive en la capa web.

```java
@WebMvcTest(ControladorProductos.class)
class ControladorProductosTest {

    @Autowired MockMvc mvc;
    @MockitoBean ServicioProductos servicio;

    @Test
    void devuelveElProducto() throws Exception {
        when(servicio.porId(7L)).thenReturn(new ProductoRespuesta(7L, "Taza"));

        mvc.perform(get("/api/productos/7"))
           .andExpect(status().isOk())
           .andExpect(jsonPath("$.nombre").value("Taza"));
    }

    @Test
    void sinNombreEsUn400() throws Exception {
        mvc.perform(post("/api/productos")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"nombre\": \"\"}"))
           .andExpect(status().isBadRequest());
    }
}
```

- `@WebMvcTest` arranca **solo la capa web**: rutas, validación, JSON y códigos. Sin red y sin base.
- `@MockitoBean` pone un servicio de mentira. La lógica ya se probó aparte, y aquí solo interesa la puerta.

## La pirámide

Muchas pruebas **unitarias** en la base, porque son baratas y tardan milisegundos. Algunas de la **web**. Y unas pocas de la **aplicación entera** arriba.

Al revés, la suite tarda veinte minutos y la gente deja de pasarla.

**Qué cedes:** un doble responde lo que tú le dices. Si el servicio real cambia, estas pruebas pueden seguir en verde. Por eso existe la punta de la pirámide. Este ejemplo es para leerlo: el taller lleva MockMvc, pero no las anotaciones de prueba de Spring Boot.
