Un libro tiene páginas; una camiseta, tallas. En vez de una columna para cada rareza, `jsonb` guarda un documento dentro de la fila:

```sql
create table productos (
    id      integer generated always as identity primary key,
    nombre  text not null,
    precio  numeric(10, 2) not null,
    datos   jsonb not null default '{}'
);

insert into productos (nombre, precio, datos) values
    ('Camiseta', 15, '{"color": "rojo", "tallas": ["S", "M"], "peso": 120}'),
    ('Libro', 20, '{"paginas": 300, "peso": 400}');
```

## Leer

```sql
select nombre,
       datos ->> 'color' as color,
       (datos ->> 'peso')::int as peso,
       datos -> 'tallas' ->> 0 as primera_talla
from productos
where datos @> '{"color": "rojo"}';
```

- `->` da JSON y `->>` da **texto**.
- `@>` pregunta si contiene esa parte.
- `?` pregunta si tiene esa clave.

Como `->>` da texto, hay que convertir para comparar números. Ordenado como texto, `'9999'` va después de `'10000'`.

## Cambiar una parte

```sql
update productos
set datos = datos || '{"color": "azul"}'
where nombre = 'Camiseta';
```

`||` mezcla los dos y gana el de la derecha.

## Buscar deprisa

```sql
create index productos_datos on productos using gin (datos);
```

Un índice **GIN** apunta cada clave y cada valor. Sirve para `@>` y `?`. **No** sirve para `datos ->> 'color' = 'rojo'`: esa consulta sigue recorriendo la tabla.

## ¿Columna o JSON?

Columna para lo que tienen todas las filas, lo que se relaciona o lo que lleva reglas. `jsonb` para lo que varía de un producto a otro.

**Qué cedes:** la base ya no te corrige. Si escribes `datos ->> 'colro'` no falla: devuelve `NULL`. Y nada obliga a que `peso` sea un número.
