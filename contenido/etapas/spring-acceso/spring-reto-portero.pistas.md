**Empieza por lo que puede pasar sin nada.** Después, ¿quién es? Después, ¿puede? Cada «no» contesta y sale.
---
**Cuidado con `DELETE /productos/1`**: la ruta es la de los productos, pero no es pública. ¿Qué dos cosas miras?

**Si algo contesta `401` y aun así llega al controlador**, falta un `return`.
---
**Separa dos métodos**: uno que diga si la petición es pública y otro que devuelva un `Optional<Sesion>`. En el segundo, la cabecera puede ser `null`, o empezar por otra cosa.
---
**Casi el código.**

- `peticion.getMethod().equals("GET") && peticion.getRequestURI().startsWith("/productos")`
- `pases.leer(cabecera.substring("Bearer ".length()))`
- `respuesta.setStatus(401); return;`
- `peticion.setAttribute("usuario", sesion.get().usuario());`
