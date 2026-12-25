Una imagen de producción lleva **lo justo para ejecutar**. Ni compilador, ni código fuente, ni permisos de más.

## Varias etapas

```dockerfile
FROM maven:3-eclipse-temurin-25 AS construir
WORKDIR /src
COPY . .
RUN mvn -q package -DskipTests

FROM eclipse-temurin:25-jre
COPY --from=construir /src/target/tienda.jar /tienda.jar
USER 1000
ENTRYPOINT ["java", "-jar", "/tienda.jar"]
```

La primera etapa compila. La segunda copia **solo el resultado**, y es la única que queda en la imagen final. (Este archivo es para leerlo: aquí se ha comprobado el mecanismo con una imagen de Python, no esta construcción con Maven.)

## Sin root

Si no dices nada, el proceso corre como **root** dentro del contenedor. Con `USER 1000`, quien entre por un fallo de tu aplicación no puede escribir donde quiera.

## Etiquetas que dicen algo

Una etiqueta es un nombre que **se puede mover**. `latest` no significa «la más nueva»: es la que se usa cuando no escribes otra.

- Publica versiones: `tienda:1.4.2`. Una versión publicada no se reutiliza; la corrección es la `1.4.3`.
- Si necesitas exactamente la misma imagen siempre, usa el **digest** (`tienda@sha256:…`), que sale del contenido y no se mueve.

**Qué cedes:** cuanto más pequeña es la imagen, menos herramientas tienes dentro para investigar. Alpine, además, usa otra biblioteca de C (`musl`), y algunas dependencias nativas fallan: pruébala antes.

**En la entrevista:** «¿Cómo mejorarías este Dockerfile para producción?» Varias etapas, imagen base con versión fija, dependencias antes que código, usuario sin privilegios y ningún secreto dentro.
