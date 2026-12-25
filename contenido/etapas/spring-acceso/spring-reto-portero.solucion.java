import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Optional;
import org.springframework.web.filter.OncePerRequestFilter;

record Sesion(long usuario, String rol) {
}

/** Comprueba la firma y la caducidad, como en el reto anterior. */
interface Pases {
    Optional<Sesion> leer(String token);
}

public class Portero extends OncePerRequestFilter {
    private final Pases pases;

    public Portero(Pases pases) {
        this.pases = pases;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest peticion, HttpServletResponse respuesta, FilterChain cadena) throws ServletException, IOException {
        if (esPublica(peticion)) {
            cadena.doFilter(peticion, respuesta);
            return;
        }
        Optional<Sesion> sesion = identificar(peticion);
        if (sesion.isEmpty()) {
            respuesta.setStatus(401);
            return;
        }
        if (esDeAdministracion(peticion) && !sesion.get().rol().equals("ADMIN")) {
            respuesta.setStatus(403);
            return;
        }
        peticion.setAttribute("usuario", sesion.get().usuario());
        cadena.doFilter(peticion, respuesta);
    }

    private static boolean esPublica(HttpServletRequest peticion) {
        return peticion.getMethod().equals("GET") && peticion.getRequestURI().startsWith("/productos");
    }

    private static boolean esDeAdministracion(HttpServletRequest peticion) {
        return peticion.getRequestURI().startsWith("/admin/");
    }

    private Optional<Sesion> identificar(HttpServletRequest peticion) {
        String cabecera = peticion.getHeader("Authorization");
        if (cabecera == null || !cabecera.startsWith("Bearer ")) {
            return Optional.empty();
        }
        return pases.leer(cabecera.substring("Bearer ".length()));
    }
}
