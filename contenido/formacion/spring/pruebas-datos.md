¿Con qué base pruebas las consultas? La respuesta cómoda es H2, en memoria. Es una trampa: es **otro motor**. Lo que pasa en H2 puede fallar en PostgreSQL, y al revés.

## La base de verdad, de usar y tirar

```java
@SpringBootTest
@Testcontainers
class PedidosTest {

    @Container @ServiceConnection
    static PostgreSQLContainer<?> base = new PostgreSQLContainer<>("postgres:16");

    @Test @Transactional
    void restaElStock() { … }
}
```

**Testcontainers** levanta un PostgreSQL real en Docker, la aplicación se conecta a él y al acabar se destruye.

`@Transactional` en una prueba hace `rollback` al terminar cada una: la siguiente encuentra la base limpia.

## Cuánto arrancar

- `@WebMvcTest`: solo la web.
- `@DataJpaTest`: solo los repositorios.
- `@SpringBootTest`: **la aplicación entera**, con sus piezas reales unidas. Pocas, y para los caminos que más duelen: comprar, pagar, entrar.

**La trampa del rollback:** como nunca se confirma, no verás los fallos que aparecen al hacer `commit`, como algunas restricciones que se comprueban al final.

**Qué cedes:** hace falta Docker, y arrancar tarda segundos en vez de milisegundos. Este ejemplo es para leerlo: Testcontainers no está en el taller y aquí no se ha ejecutado.
