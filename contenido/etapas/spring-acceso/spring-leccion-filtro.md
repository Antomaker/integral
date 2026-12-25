Podrías empezar cada método con `if (no ha entrado) …`. Son treinta métodos, y el que se te olvide queda abierto sin que nada avise.

Hace falta **un solo sitio** por el que pase todo. En la web de Java se llama **filtro**:

```java
public class Cronometro extends OncePerRequestFilter {

    @Override
    protected void doFilterInternal(HttpServletRequest peticion, HttpServletResponse respuesta,
            FilterChain cadena) throws ServletException, IOException {
        long inicio = System.nanoTime();
        cadena.doFilter(peticion, respuesta);
        log.info("{} en {} ns", peticion.getRequestURI(), System.nanoTime() - inicio);
    }
}
```

La línea importante es `cadena.doFilter(…)`. Significa **«que siga»**: al siguiente filtro y, al final, al controlador.

Si no la llamas, la petición **acaba ahí**. El controlador ni se entera:

```java
respuesta.setStatus(503);
return;                      // sin doFilter: cortado
```

{{paso 1}}

## Lo que sabe un filtro

| Para saber | Se pide |
|---|---|
| el método | `peticion.getMethod()` → `"GET"` |
| la ruta | `peticion.getRequestURI()` → `"/productos/1"` |
| una cabecera | `peticion.getHeader("Authorization")`, o `null` si no viene |

Y puede dejar una nota para los de dentro:

```java
peticion.setAttribute("usuario", 7L);
```

El controlador la recoge con `@RequestAttribute Long usuario`. Esa nota la ha puesto tu filtro, no el cliente: es de fiar.

## El orden

Los filtros van en fila y el orden importa. Uno que apunta quién ha entrado tiene que ir **detrás** del que lo averigua.

## Lo que cedes

Quien lee un controlador no ve que hay un portero delante. Y un error en el filtro es un error en **todas** las rutas a la vez.
