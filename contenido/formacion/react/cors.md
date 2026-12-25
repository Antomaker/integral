React corre en `localhost:5173` y Spring en `localhost:8080`. Para el navegador son **orígenes distintos**: cambia el puerto. Una página no puede leer respuestas de otro origen si este no lo autoriza. Eso es CORS.

```text
Access to fetch at 'http://localhost:8080/api/productos' from origin 'http://localhost:5173'
has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present
```

En tu código solo ves `TypeError: Failed to fetch`, lo mismo que con el servidor apagado. **El motivo está en la consola.**

## En desarrollo: un proxy

```ts
// vite.config.ts
export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:8080' } },
});
```

El navegador pide `/api/productos` a Vite, y Vite se lo pide a Spring. Para el navegador todo es el mismo origen: no hay CORS. Solo existe mientras programas.

## En producción, con dos dominios

Lo autoriza **el servidor**:

```java
@Bean
CorsConfigurationSource corsConfigurationSource() {
    var reglas = new CorsConfiguration();
    reglas.setAllowedOrigins(List.of("https://tienda.ejemplo.com"));
    reglas.setAllowedMethods(List.of("GET", "POST"));
    reglas.setAllowedHeaders(List.of("Authorization", "Content-Type"));
    var fuente = new UrlBasedCorsConfigurationSource();
    fuente.registerCorsConfiguration("/api/**", reglas);
    return fuente;
}
```

Con Spring Security, añade `http.cors(Customizer.withDefaults())`.

## La pregunta previa

Antes de un `POST` con JSON, o de cualquier petición con `Authorization`, el navegador manda un `OPTIONS` para preguntar. Se llama *preflight* y **no lleva el token**. Sin `http.cors(…)`, Spring Security lo rechaza con 401 y tu petición no llega a salir.

Otro fallo que despista, comprobado con Spring Boot 4.2: si das las reglas solo a Spring MVC, con `addCorsMappings`, el 200 funciona, pero el **401 sale sin la cabecera** y el navegador lo tapa. Tu código ve «Failed to fetch» en vez de un 401. Con el `CorsConfigurationSource` de arriba llega bien.

## Lo que no arregla nada

`mode: 'no-cors'` en `fetch` no salta la regla: devuelve una respuesta opaca, con estado 0 y sin datos que leer.

**Qué cedes:** cada origen que autorizas puede leer tu API desde el navegador de tus usuarios. Escribe los que sean, no `*`.

**En la entrevista:** «¿CORS protege la API?» «No: con `curl` no existe. Limita qué webs pueden leer la respuesta desde un navegador».
