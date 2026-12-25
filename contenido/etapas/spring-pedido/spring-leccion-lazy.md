Pides los pedidos del día y pintas el nombre de cada cliente:

```java
for (Pedido pedido : pedidos.findAll()) {
    System.out.println(pedido.cliente().nombre());
}
```

Con tres pedidos de tres clientes salen **cuatro** consultas: una para los pedidos y otra por cada cliente. Con mil, mil una. Se llama **problema N+1** y no da ningún error: solo va lento, y solo cuando hay datos de verdad.

## Perezoso o impaciente

- **`LAZY`**: el cliente se lee cuando lo usas. Si no lo usas, no cuesta nada.
- **`EAGER`**: se lee siempre, lo uses o no.

`@ManyToOne` es `EAGER` si no dices nada, por eso lo escribes siempre. Y ojo: `EAGER` **no arregla el N+1**. Con `findAll()` salen las mismas cuatro consultas, y ahora también cuando no necesitas al cliente.

## Pedirlo todo de una vez

La solución es decir en esa consulta qué más vas a usar:

```java
interface Pedidos extends JpaRepository<Pedido, Long> {
    @Query("select p from Pedido p join fetch p.cliente")
    List<Pedido> conCliente();
}
```

`@Query` lleva **JPQL**: se parece a SQL, pero habla de tus clases y tus campos (`Pedido`, `p.cliente`), no de tablas y columnas. `join fetch` es el `join` de siempre que, además, rellena el objeto.

{{paso 3}}

## El error que verás

```
LazyInitializationException: Could not initialize proxy [Cliente#1] - no session
```

Significa: «has pedido algo perezoso cuando la transacción ya había terminado». No se arregla con `EAGER`. Se arregla leyendo dentro de la transacción lo que vas a necesitar.

## Lo que cedes

Con `LAZY` decides tú cuándo se lee, y tienes que acordarte en cada pantalla. `join fetch` trae todo junto: con muchos pedidos y muchas líneas, son muchas filas de golpe.
