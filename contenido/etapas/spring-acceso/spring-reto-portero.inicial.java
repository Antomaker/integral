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
        cadena.doFilter(peticion, respuesta);
    }
}
