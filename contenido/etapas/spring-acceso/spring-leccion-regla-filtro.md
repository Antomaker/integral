Un encargo parecido al tuyo, de principio a fin. El portero de un gimnasio.

> Ver horarios es público. Todo lo demás pide un carné en la cabecera `Carne`. Sin carné o con uno que no vale, `401`. Las rutas de `/sauna` son solo para socios `PREMIUM`: si no lo eres, `403`. Al controlador le llega el número de socio.

`Carnes.leer(texto)` devuelve un `Optional<Socio>`, vacío si no vale.

## Paso 1. El esqueleto

```java
public class PorteroGimnasio extends OncePerRequestFilter {
    private final Carnes carnes;

    public PorteroGimnasio(Carnes carnes) {
        this.carnes = carnes;
    }
```

## Paso 2. La decisión, de arriba abajo

Cada regla corta y sale. Lo que llega al final, pasa:

```java
    @Override
    protected void doFilterInternal(HttpServletRequest peticion, HttpServletResponse respuesta,
            FilterChain cadena) throws ServletException, IOException {
        if (esPublica(peticion)) {
            cadena.doFilter(peticion, respuesta);
            return;
        }
        Optional<Socio> socio = identificar(peticion);
        if (socio.isEmpty()) {
            respuesta.setStatus(401);
            return;
        }
        if (peticion.getRequestURI().startsWith("/sauna") && !socio.get().tipo().equals("PREMIUM")) {
            respuesta.setStatus(403);
            return;
        }
        peticion.setAttribute("socio", socio.get().numero());
        cadena.doFilter(peticion, respuesta);
    }
```

Fíjate en el `return` después de cada `doFilter` y de cada `setStatus`. Sin él, el código sigue y la petición puede pasar **después** de haber contestado `401`.

## Paso 3. Las preguntas, con nombre

Pública es una ruta **y** un método:

```java
    private static boolean esPublica(HttpServletRequest peticion) {
        return peticion.getMethod().equals("GET") && peticion.getRequestURI().startsWith("/horarios");
    }
```

Y la cabecera puede no venir:

```java
    private Optional<Socio> identificar(HttpServletRequest peticion) {
        String carne = peticion.getHeader("Carne");
        if (carne == null) {
            return Optional.empty();
        }
        return carnes.leer(carne);
    }
}
```

En tu reto, la cabecera es `Authorization` y empieza por `Bearer `, con su espacio. Para quedarte con lo de detrás:

```java
String token = cabecera.substring("Bearer ".length());
```

`substring(n)` devuelve el texto a partir de la letra `n`. Antes, comprueba con `startsWith` que de verdad empieza así.

## Paso 4. Los casos que lo rompen

- `DELETE /horarios/3` sin carné: la ruta es pública, el método no.
- Un socio normal en `/sauna`: ¿`403`, o `401`?
- Una ruta que no está en ninguna regla: ¿abierta o cerrada?
