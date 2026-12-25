Tienes dos mitades: una clase `Producto` que se protege sola y una tabla `productos` que sobrevive al apagar el programa. Falta quien las una, y ahí entra **Spring**.

## Qué es Spring Boot

Toda aplicación de servidor repite lo mismo: escuchar peticiones, conectarse a la base, abrir y cerrar transacciones. **Spring** ya trae escritas esas partes. **Spring Boot** las configura por ti: mira qué bibliotecas usa tu proyecto y decide algo sensato.

- ¿Está la de web? Arranca un servidor.
- ¿Está la de datos, con el conector de PostgreSQL? Prepara la conexión.

Tú solo escribes lo que se sale de lo normal, en un archivo `application.properties`:

```properties
spring.datasource.url=jdbc:postgresql://localhost/tienda
```

## Las anotaciones

Spring sabe qué hacer con tus clases porque las marcas:

```java
@Entity
public class Cupon { … }
```

Una **anotación** empieza por `@` y se pone encima de una clase, un campo o un método. Por sí sola **no hace nada**: es una etiqueta que otro programa lee. Si nadie la lee, es un adorno.

## A dónde vas

1. **De tabla a clase**: las anotaciones que describen tu tabla.
2. **Guardar y leer**: qué pasa con tu constructor.
3. **Cambiar sin guardar**: las transacciones hacen el `update`.
4. **De la regla al código**: convertir una clase en entidad, paso a paso.

## Lo que cedes

Mucho ocurre sin que lo veas. Cuando algo falla, hay que saber qué había detrás. Por eso antes escribiste la clase y la tabla a mano.
