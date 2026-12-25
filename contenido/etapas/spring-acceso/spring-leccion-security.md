Spring Security es una cadena de filtros ya escritos y muy probados. Tú pones las reglas:

```java
@Configuration
@EnableWebSecurity
public class Seguridad {

    @Bean
    SecurityFilterChain reglas(HttpSecurity http) throws Exception {
        return http
                .authorizeHttpRequests(peticiones -> peticiones
                        .requestMatchers(HttpMethod.GET, "/productos/**").permitAll()
                        .requestMatchers("/admin/**").hasRole("ADMIN")
                        .anyRequest().authenticated())
                .oauth2ResourceServer(servidor -> servidor.jwt(Customizer.withDefaults()))
                .build();
    }
}
```

Léelo con lo que ya sabes:

- `SecurityFilterChain`: la fila de filtros.
- `permitAll()`, `hasRole("ADMIN")`, `authenticated()`: la tabla de la lección anterior.
- `anyRequest().authenticated()`: **cerrado por defecto**. Siempre al final.
- `.jwt(…)`: leer la cabecera, comprobar la firma y la caducidad.

Gana **la primera regla que encaja**. Si pones `anyRequest()` antes que otra, Spring se niega a arrancar.

> Este código es para leer. El taller no lleva Spring Security: en los retos escribes tú la parte que él haría.

## El prefijo fantasma

`hasRole("ADMIN")` busca en realidad `ROLE_ADMIN`: añade el prefijo solo. Si en tu base guardas `ADMIN` y nadie lo convierte, contestará `403` a todos y no dirá por qué.

## Contraseñas

```java
@Bean
PasswordEncoder codificador() {
    return new BCryptPasswordEncoder();
}
```

`encode(texto)` al registrar. `matches(texto, hash)` al entrar.

Y al fallar, el mismo mensaje siempre: «correo o contraseña incorrectos». Decir «ese correo no existe» regala la lista de clientes a quien vaya probando.

## CORS no es un portero

Si tu web está en `tienda.example` y la API en `api.tienda.example`, el **navegador** no deja leer la respuesta hasta que la API dice que confía en esa web. Es CORS.

Protege a la gente que usa un navegador. No protege tu API: quien la llame desde un programa ni se entera. CORS no sustituye a comprobar el token.

## Lo que cedes

Mucho pasa sin que lo veas, y cuando algo contesta `403` cuesta saber quién ha sido. Ahora sabes qué buscar: en qué filtro se ha parado.
