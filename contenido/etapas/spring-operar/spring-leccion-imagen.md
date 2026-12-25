Una **imagen** es una caja con todo lo que el programa necesita: el sistema, Java y tu aplicación. Un **contenedor** es esa caja funcionando. Como la clase y el objeto.

Se describe en un archivo, el `Dockerfile`:

```dockerfile
# 1. Construir
FROM eclipse-temurin:25-jdk-alpine AS construir
WORKDIR /obra
COPY . .
RUN ./mvnw package
RUN java -Djarmode=tools -jar target/tienda.jar extract --layers --destination fuera

# 2. Lo que se publica
FROM eclipse-temurin:25-jre-alpine
WORKDIR /app
RUN adduser -S -H tienda
COPY --from=construir /obra/fuera/dependencies/ ./
COPY --from=construir /obra/fuera/spring-boot-loader/ ./
COPY --from=construir /obra/fuera/snapshot-dependencies/ ./
COPY --from=construir /obra/fuera/application/ ./
USER tienda
ENTRYPOINT ["java", "-jar", "tienda.jar"]
```

{{paso 3}}

## Dos partes

Para construir hacen falta Maven, el compilador y tu código. Para funcionar, no. La segunda parte empieza de cero y solo se lleva el resultado. Menos peso y **menos cosas que alguien pueda usar si entra**.

## Capas

Cada línea es una **capa**, y Docker guarda las que no han cambiado. Las bibliotecas cambian poco; tu código, cada día. Por eso se copian **antes**.

En una aplicación de prueba, mínima, las bibliotecas ocupaban 20 MB, y el código, 12 **kB**. Con las capas separadas, publicar un cambio mueve solo lo segundo.

## Quién la ejecuta

Si no dices nada, el programa corre como **`root`**. Con `USER tienda`, quien se cuele tiene las manos más atadas. El menor privilegio, otra vez.

## La última línea, con corchetes

Al parar un contenedor, Docker manda un aviso: «ve cerrando». Con los corchetes, le llega a Java, que termina las peticiones a medias y se va. Sin ellos se abre un intérprete en medio, **puede quedarse el aviso**, y al rato Docker corta por lo sano.

## La configuración, fuera

```bash
docker run -p 8080:8080 -e SPRING_DATASOURCE_URL=jdbc:postgresql://base:5432/tienda tienda:1.4
```

`1.4` es la etiqueta. Evita publicar `latest`: si algo va mal, «vuelve a la de antes» necesita que la de antes tenga nombre.

## Lo que cedes

Una pieza más que entender, y que **caduca**: el sistema de dentro también tiene fallos que se descubren después. Una imagen que nadie vuelve a construir en un año es un año de agujeros conocidos.
