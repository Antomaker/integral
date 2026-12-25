Queda un hueco. Los dobles no saben SQL. ¿Quién comprueba que la resta de existencias no deja vender de más?

## Una base parecida, que no es la misma

Hay bases que viven en la memoria, como H2, y arrancan en un instante. La tentación es usarlas para todo. Pero no son PostgreSQL: hay órdenes que una entiende y la otra no, como `distinct on`. La prueba sale verde y la tienda falla, o al revés.

Tus retos de JPA usan H2, y está bien: lo que se aprende ahí es JPA. Los de SQL usan **PostgreSQL de verdad**, porque lo que se aprende es PostgreSQL. La pregunta es esa: ¿de qué depende lo que quiero probar?

## Una de verdad, de usar y tirar

Con Docker, una base vacía tarda unos segundos. Se enciende para las pruebas y se tira al acabar. La biblioteca que lo hace desde Java se llama **Testcontainers**:

```java
@SpringBootTest
@Testcontainers
class ExistenciasTest {

    @Container
    @ServiceConnection
    static PostgreSQLContainer base = new PostgreSQLContainer("postgres:16");

    @Autowired
    ProductoRepository productos;
}
```

- **`@SpringBootTest`** arranca la aplicación entera.
- **`@Container`** enciende la base antes y la apaga después.
- **`@ServiceConnection`** le dice a la aplicación dónde está.

Este código es para leerlo: aquí no se ha ejecutado. Necesita un proyecto con esas bibliotecas.

## Que una no ensucie a la otra

Si una prueba guarda una taza y la siguiente cuenta productos, el resultado depende del orden. Dos salidas:

- **`@Transactional`** en la clase de pruebas: cada una se deshace al terminar.
- **Vaciar** las tablas antes de cada una.

La primera es más rápida. Pero como nunca confirma, **no sirve para probar dos compras a la vez**.

## Lo que cedes

Segundos en cada pasada, y Docker encendido en cada equipo. Por eso son pocas: las consultas con miga y lo que depende de la base.
