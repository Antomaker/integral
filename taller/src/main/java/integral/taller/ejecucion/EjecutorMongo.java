package integral.taller.ejecucion;

import integral.taller.veredicto.LecturaMongo;
import integral.taller.veredicto.Veredicto;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;

/** Ejecuta el código con mongosh en una base nueva, que se borra al terminar. */
@Component
public class EjecutorMongo {

    private static final List<String> CONTENEDOR = List.of("docker", "exec", "-i", "integral-mongo", "sh");

    public Veredicto evaluar(String codigo, String comprobacion, JsonNode esperado) {
        String marca = UUID.randomUUID().toString();
        String base = "r_" + marca.replace("-", "");
        String guion = "d=$(mktemp -d); cd $d\n"
                + Guion.comoArchivo(codigo, "codigo.js")
                + Guion.comoArchivo(comprobacion, "comprobacion.js")
                + """
                timeout -k 1 10 mongosh %1$s --quiet --json=relaxed --eval "$(cat codigo.js)" \
                --eval 'print("%2$s")' --eval "$(cat comprobacion.js)" > salida 2>&1 </dev/null
                codigo=$?
                tail -c 20000 salida
                cd /; rm -r $d
                timeout 10 mongosh %1$s --quiet --eval 'db.dropDatabase()' >/dev/null 2>&1 </dev/null &
                exit $codigo
                """.formatted(base, marca);
        return LecturaMongo.leer(Guion.ejecutar(CONTENEDOR, guion), marca, esperado);
    }
}
