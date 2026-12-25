package integral.taller.api;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** {@code clase} acaba siendo un nombre de archivo dentro del guion: por eso solo admite letras y números. */
record RetoJava(
        @NotBlank @Size(max = 60) @Pattern(regexp = "[A-Z][A-Za-z0-9]*") String clase,
        @NotBlank @Size(max = 20_000) String codigo,
        @NotBlank @Size(max = 20_000) String pruebas) {}
