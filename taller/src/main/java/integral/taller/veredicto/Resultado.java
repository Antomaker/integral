package integral.taller.veredicto;

import com.fasterxml.jackson.annotation.JsonProperty;

public enum Resultado {
    @JsonProperty("aprobado") APROBADO,
    @JsonProperty("fallo") FALLO,
    @JsonProperty("no-ejecuta") NO_EJECUTA,
    @JsonProperty("tiempo") TIEMPO
}
