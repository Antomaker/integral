Una lista de un millón de pedidos se enseña por páginas. Lo primero que se aprende es `offset`:

```sql
select id, fecha, total from pedidos
order by fecha desc, id desc
limit 20 offset 40;
```

«Sáltate 40 y dame 20»: la página 3.

## Por qué se hace lento

La base no sabe saltar. Lee las que te saltas y las tira. Medido con un millón de filas **y su índice**:

| Página | Filas leídas | Tiempo |
|---|---|---|
| la primera | 20 | 0,02 ms |
| `offset 500000` | 500.020 | 70 ms |

Y hay otro problema: si entra un pedido nuevo mientras miras la página 1, todo se corre un puesto. El último de la 1 sale **otra vez** en la 2.

## Seguir desde la última

En vez de «sáltate 40», di «lo que va después de este»:

```sql
select id, fecha, total from pedidos
where (fecha, id) < ('2026-02-20 10:00+00', 4)
order by fecha desc, id desc
limit 20;
```

Los dos valores son los de la **última fila que enseñaste**. Con este índice, la base va directa:

```sql
create index pedidos_recientes on pedidos (fecha desc, id desc);
```

Por el medio de la tabla: 20 filas leídas y 0,04 ms. Da igual lo lejos que estés. Se llama paginar por **cursor**, o *keyset*.

## El id no sobra

Dos pedidos pueden tener la misma fecha. Ordenando solo por fecha, su orden no está decidido, y al cortar justo entre ellos uno se repite o se pierde. `id` no se repite y deshace el empate. Vale también para `offset`.

## ¿Cuál?

- **Cursor**: «cargar más», una API pública, tablas grandes.
- **`offset`**: una pantalla interna con pocas páginas y botones «1, 2, 3».

**Qué cedes:** con un cursor no puedes saltar a la página 57, solo seguir. Y «página 1 de 50.000» exige contarlo todo: pregunta si alguien lo necesita.
