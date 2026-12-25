Todo lo que llega de fuera puede estar mal, por error o a propósito. Se comprueba en la puerta.

```java
record RegistroUsuario(
    @NotBlank @Pattern(regexp = "[a-z0-9]+") String usuario,
    @NotBlank @Email String correo,
    @Min(18) int edad) {}

@PostMapping
UsuarioRespuesta registrar(@Valid @RequestBody RegistroUsuario datos) { … }
```

Sin `@Valid`, las anotaciones están de adorno: no se comprueba nada. Con él, un dato malo da `400` antes de que se ejecute tu método.

Para un parámetro suelto, en Spring Boot 4 basta poner la restricción en el propio parámetro: `@RequestParam @Min(1) int pagina`.

## Responde con todo

Si llegan cuatro campos mal, devuelve los **cuatro**, cada uno con su mensaje. Corregir de uno en uno desespera a cualquiera.

## Dónde va cada regla

- **De forma**, se ve mirando solo el dato: «solo minúsculas y números» → anotación en el DTO.
- **De negocio**, hay que preguntar a alguien: «ese correo ya existe» → servicio, con una excepción que acaba en `409`.

Si escribes tu propia anotación, su validador debe **dejar pasar `null`**. De la ausencia ya se encarga `@NotNull`, y así se combinan.

**Qué cedes:** las reglas de forma quedan repartidas en anotaciones. Y validar en el navegador también conviene, pero solo por comodidad: se puede saltar.
