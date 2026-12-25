package integral.taller.api;

import integral.taller.ejecucion.EjecutorJava;
import integral.taller.ejecucion.EjecutorMongo;
import integral.taller.ejecucion.EjecutorSql;
import integral.taller.ejecucion.TallerNoDisponible;
import integral.taller.veredicto.Veredicto;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
class TallerController {

    private final EjecutorJava java;
    private final EjecutorSql sql;
    private final EjecutorMongo mongo;

    TallerController(EjecutorJava java, EjecutorSql sql, EjecutorMongo mongo) {
        this.java = java;
        this.sql = sql;
        this.mongo = mongo;
    }

    @PostMapping("/java")
    Veredicto java(@Valid @RequestBody RetoJava reto) {
        return java.evaluar(reto.clase(), reto.codigo(), reto.pruebas());
    }

    @PostMapping("/sql")
    Veredicto sql(@Valid @RequestBody RetoDatos reto) {
        return sql.evaluar(reto.codigo(), reto.comprobacion(), reto.esperado());
    }

    @PostMapping("/mongo")
    Veredicto mongo(@Valid @RequestBody RetoDatos reto) {
        return mongo.evaluar(reto.codigo(), reto.comprobacion(), reto.esperado());
    }

    @ExceptionHandler
    ProblemDetail noDisponible(TallerNoDisponible e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.SERVICE_UNAVAILABLE, e.getMessage());
    }
}
