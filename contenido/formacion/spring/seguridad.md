Dos preguntas distintas, siempre en este orden:

1. **Autenticación**: ¿quién eres? Si no lo sé, `401`.
2. **Autorización**: ¿puedes hacer esto? Si no, `403`.

```java
@Bean
SecurityFilterChain reglas(HttpSecurity http) throws Exception {
    return http
        .authorizeHttpRequests(r -> r
            .requestMatchers("/api/admin/**").hasRole("ADMIN")
            .anyRequest().authenticated())
        .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()))
        .csrf(c -> c.disable())
        .build();
}
```

Las reglas se miran de arriba abajo y gana la primera que encaja. La última cierra todo lo demás: lo que olvides queda **cerrado**.

`hasRole("ADMIN")` ya busca `ROLE_ADMIN`. Si escribes `hasRole("ROLE_ADMIN")`, buscará `ROLE_ROLE_ADMIN` y no entrará nadie.

## Dos siglas que se confunden

- **CSRF**: otra web usa **tu cookie** sin que te enteres. Con un token en la cabecera, el navegador no lo manda solo, así que una API sin cookies puede desactivarlo. Con sesiones y cookies, no.
- **CORS**: qué otras webs pueden **leer** tus respuestas desde un navegador. No protege tu API: con `curl` no existe.

## Al fallar el acceso

«Credenciales inválidas», sin decir si falló el usuario o la contraseña. Lo contrario regala la lista de usuarios. Y las contraseñas, siempre con un resumen lento como BCrypt.

**Qué cedes:** cada puerta añade fricción y configuración. Este código se ha escrito para leerlo: Spring Security no está en el taller y aquí no se ha ejecutado.
