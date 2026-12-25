**Cinco reglas, cinco pruebas.** La primera está a medias: con `status().isOk()` no se nota que devuelve otro producto.
---
**Para mirar dentro del JSON**, `jsonPath("$.nombre")`. Para decir que algo no está, acaba en `.doesNotExist()`.

**Para la cabecera**, `header().string(…, …)`.
---
**Para mandar datos** hacen falta dos cosas: `.contentType(MediaType.APPLICATION_JSON)` y `.content(…)`. Van dentro de `perform`, detrás de `post("/productos")`.
---
**Casi el código.**

- `.andExpect(jsonPath("$.nombre").value("Taza"));`
- `.andExpect(jsonPath("$.coste").doesNotExist());`
- `.content("{\"nombre\":\"Vaso\",\"precio\":4.5}")`
- `.andExpect(status().isCreated()).andExpect(header().string("Location", "/productos/3"));`
- la última, igual, con `-1` y `status().isBadRequest()`
