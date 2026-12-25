package integral.taller.api;

import integral.taller.Ajustes;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/** Cualquier página abierta en el navegador puede llamar a 127.0.0.1: solo se atiende a la app. */
@Component
class FiltroOrigen extends OncePerRequestFilter {

    private final Ajustes ajustes;

    FiltroOrigen(Ajustes ajustes) {
        this.ajustes = ajustes;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest peticion, HttpServletResponse respuesta, FilterChain cadena)
            throws ServletException, IOException {
        String origen = peticion.getHeader(HttpHeaders.ORIGIN);
        if (origen != null && ajustes.origenes().contains(origen)) {
            cadena.doFilter(peticion, respuesta);
        } else {
            respuesta.sendError(HttpServletResponse.SC_FORBIDDEN);
        }
    }
}
