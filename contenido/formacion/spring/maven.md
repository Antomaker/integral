Un proyecto real usa decenas de bibliotecas, y cada una necesita otras. **Maven** las descarga y construye tu programa igual en todos los equipos.

## pom.xml

Es el archivo donde dices qué necesitas. Cada **dependencia** es una biblioteca externa con su dirección:

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-validation</artifactId>
</dependency>
```

Maven la baja de un repositorio público la primera vez y la guarda en tu equipo. Aquí falta la versión porque Spring Boot ya fija una combinación que funciona junta.

## El ciclo

Las fases van en orden, y pedir una ejecuta las anteriores:

`compile` → `test` → `package` → `verify` → `install`

```bash
mvn clean package
```

`clean` borra lo compilado antes. `package` compila, pasa las pruebas y deja un `.jar` en `target/`. Si una prueba falla, **no hay jar**: es justo lo que quieres.

Muchos proyectos traen `mvnw`, que usa la versión de Maven del proyecto sin que instales nada.

**Qué cedes:** XML largo, y cada dependencia es código de otra persona dentro de tu programa. Añádelas porque hacen falta, no por si acaso.
