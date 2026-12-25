Puedes llamar a `controlador.uno(7L)` desde una prueba. Pasará, y no habrá probado casi nada: ni la ruta, ni el JSON, ni la validación, ni el `404`. Todo eso lo pone **Spring**, antes y después de tu método.

**MockMvc** hace una petición completa por el camino de verdad, sin abrir ningún puerto. Es lo que ha corregido tus retos de la API.

```java
MockMvc web = MockMvcBuilders.standaloneSetup(new LibrosController(libros)).build();

web.perform(get("/libros/7"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.titulo").value("Niebla"));
```

{{paso 1}}

- **`perform`** manda la petición.
- **`andExpect`** comprueba. Si no se cumple, la prueba falla.
- `libros` puede ser un doble: aquí no se prueba la base.

`perform` avisa de que puede lanzar una excepción, así que el método de prueba lleva `throws Exception`.

## Qué se puede mirar

| Qué | Cómo |
|---|---|
| el código | `status().isOk()` · `isCreated()` · `isNotFound()` · `isBadRequest()` |
| una cabecera | `header().string("Location", "/libros/8")` |
| un dato del JSON | `jsonPath("$.titulo").value("Niebla")` |
| que **no** esté | `jsonPath("$.coste").doesNotExist()` |

En `jsonPath`, **`$`** es la respuesta entera. `$.titulo` es un campo, `$[0].titulo`, el primero de una lista.

## Mandar datos

```java
web.perform(post("/libros")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"titulo\":\"Niebla\"}"))
        .andExpect(status().isCreated());
```

Sin `contentType`, Spring no sabe que es JSON y contesta `415`.

## En un proyecto de Spring Boot

Verás `@WebMvcTest(LibrosController.class)`, que monta lo mismo y además tus filtros y tu manejador de errores. Los `perform` y los `andExpect` son iguales. Con `standaloneSetup` solo está lo que tú pongas: **el portero no está**, y una prueba verde no dice nada de quién puede entrar.

## Lo que cedes

Tarda más que una prueba de unidad. Las cuentas se prueban en su clase; aquí, lo que solo existe desde fuera: rutas, códigos, cabeceras y qué se enseña.
