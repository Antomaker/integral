package integral.taller.api;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import tools.jackson.databind.JsonNode;

/** Reto de SQL o MongoDB: tras ejecutar el código, la comprobación debe devolver lo esperado. */
record RetoDatos(
        @NotBlank @Size(max = 20_000) String codigo,
        @NotBlank @Size(max = 20_000) String comprobacion,
        @NotNull JsonNode esperado) {}
