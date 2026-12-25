**Cuatro pasos, y el orden es la seguridad**: la forma, la firma, la caducidad y, al final, los datos. Cada paso que falla devuelve vacío y sale.
---
**¿Qué se firmó?** Mira `emitir`: la cabecera, un punto y los datos. Para comprobar, monta ese mismo texto con las partes que han llegado.

**Si «a.b.c» lanza una excepción**, estás abriendo los datos antes de comprobar la firma.
---
**Para leer los datos**, `abrir(partes[1])` da un `JsonNode`. Cada campo se pide por su nombre con `path`.
---
**Casi el código.**

- `String[] partes = token.split("\\.");`
- `if (!iguales(firmar(partes[0] + "." + partes[1]), partes[2]))`
- `datos.path("exp").asLong()`
- `return Optional.of(new Sesion(…, …));`
