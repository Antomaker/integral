Un encargo parecido al tuyo, de principio a fin. Las citas de una peluquería.

> - `GET /citas/5` contesta `200` con la `hora`. No enseña el `telefono`.
> - Si no existe, `404`.
> - `POST /citas` contesta `201`, con la dirección en `Location`.
> - Sin `hora`, `400`, y no la crea.

## Paso 1. Una petición, una pregunta

Cada línea del encargo es una prueba, o dos. El controlador ya viene puesto:

```java
public class CitasApiTest {
    private final MockMvc web = MockMvcBuilders.standaloneSetup(controlador).build();
```

## Paso 2. Lo que se ve

```java
    @Test
    void laCitaTraeSuHora() throws Exception {
        web.perform(get("/citas/5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.hora").value("10:30"));
    }
```

Mirar solo el `200` no basta: un controlador que devuelva **otra** cita también lo daría.

## Paso 3. Lo que no se debe ver

```java
    @Test
    void noEnsenaElTelefono() throws Exception {
        web.perform(get("/citas/5"))
                .andExpect(jsonPath("$.telefono").doesNotExist());
    }
```

Es la que nadie escribe y la que más vale. El día que alguien añada un campo a la clase, avisará.

## Paso 4. Los caminos malos

```java
    @Test
    void unaCitaQueNoExisteEsUn404() throws Exception {
        web.perform(get("/citas/999")).andExpect(status().isNotFound());
    }

    @Test
    void sinHoraSeRechaza() throws Exception {
        web.perform(post("/citas").contentType(MediaType.APPLICATION_JSON).content("{\"nombre\":\"Ana\"}"))
                .andExpect(status().isBadRequest());
    }
```

## Paso 5. Crear, entero

```java
    @Test
    void crearDiceDondeEsta() throws Exception {
        web.perform(post("/citas").contentType(MediaType.APPLICATION_JSON).content("{\"nombre\":\"Ana\",\"hora\":\"12:00\"}"))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", "/citas/6"));
    }
}
```

Las comillas de dentro del JSON llevan `\` delante, para que Java no crea que el texto se acaba ahí.

## Paso 6. Rómpelo en la cabeza

¿Y si contestara `200` al crear? Lo ve `isCreated()`. ¿Y sin `Location`? La cabecera. ¿Y si aceptara cualquier cosa? La del `400`. Si un fallo no tiene prueba al lado, falta una.
