El mismo programa corre en tu equipo, en pruebas y en producción. Lo que cambia es la **configuración**, nunca el artefacto: si compilas de nuevo para producción, estás publicando algo que nadie ha probado.

```properties
# application.properties
spring.datasource.url=jdbc:postgresql://localhost:5432/tienda
tienda.moneda=EUR
```

Una variable de entorno gana al archivo. El nombre se pone en mayúsculas y los puntos pasan a guiones bajos:

`spring.datasource.password` → `SPRING_DATASOURCE_PASSWORD`

## Perfiles

`application-prod.properties` se carga cuando el perfil activo es `prod`. Es el sitio de lo que cambia por entorno **y no es secreto**: nivel de registro, mostrar o no el SQL.

## Los secretos

Ni en el código ni en un archivo del repositorio. Llegan por variable de entorno o desde un gestor de secretos.

¿Y si ya la subiste y luego la borraste? **Sigue estando**: git guarda todo el historial. Esa contraseña está comprometida, aunque el repositorio sea privado. Se cambia por otra, y después se limpia.

**Qué cedes:** para saber con qué valores corre un servidor hay que mirar varios sitios. Documenta cada variable y haz que la aplicación **no arranque** si falta una obligatoria.
