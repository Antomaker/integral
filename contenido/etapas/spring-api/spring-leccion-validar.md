Alguien manda esto a tu tienda:

```json
{ "titulo": "", "paginas": -5 }
```

Es JSON correcto y Java lo convierte sin protestar. Si nadie lo mira, llega hasta la base. Ahí lo pararía un `check`, pero con un error feo y después de haber hecho trabajo.

Las reglas se escriben **en el DTO**:

```java
public record LibroNuevo(
        @NotBlank String titulo,
        @Min(1) int paginas) {}
```

Y en el controlador se pide que se cumplan, con **`@Valid`**:

```java
@PostMapping
public ResponseEntity<LibroVisto> crear(@Valid @RequestBody LibroNuevo nuevo) { … }
```

Si algo no cumple, Spring contesta `400` y **tu método ni se ejecuta**.

{{paso 4}}

## Las que más se usan

| Regla | Exige |
|---|---|
| `@NotNull` | que venga |
| `@NotBlank` | un texto que no esté vacío ni sea solo espacios |
| `@NotEmpty` | una lista con algún elemento |
| `@Min(1)` `@Max(99)` | un entero entre esos valores |
| `@Positive` `@PositiveOrZero` | un número mayor que cero, o cero también |
| `@Size(max = 100)` | un largo máximo |

## El `@Valid` que falta

Sin `@Valid`, las reglas **no se miran**. No hay aviso ni error: están escritas y nadie las lee.

Y pasa otra vez hacia dentro. Aquí se comprueba que la lista no esté vacía, pero no lo que hay en ella:

```java
record Prestamo(@NotEmpty List<LibroPedido> libros) {}
```

Para que entre en cada elemento hay que decírselo:

```java
record Prestamo(@NotEmpty List<@Valid LibroPedido> libros) {}
```

## ¿Y las reglas de la tienda?

«El título es obligatorio» se sabe mirando la petición: va en el DTO. «Quedan existencias» exige preguntar a la base: va en el servicio. Y el `check` de la tabla se queda, por si un día entran datos por otro camino.

## Lo que cedes

La misma regla acaba escrita en dos o tres sitios. Es a propósito: en la puerta, para contestar pronto y bien; en la base, para que no falle nunca.
