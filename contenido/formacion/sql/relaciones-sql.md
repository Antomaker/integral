Tu programa olvida sus variables al cerrarse. Una base de datos relacional guarda los datos en **tablas**: cada fila es una cosa, y cada columna, un dato suyo.

```sql
create table usuarios (
    id      serial primary key,
    nombre  varchar(100) not null
);
create table compras (
    id          serial primary key,
    usuario_id  integer not null references usuarios (id),
    importe     numeric(10, 2) not null
);
```

- **PRIMARY KEY**: identifica cada fila. Sin ella no distingues a dos «Ana García».
- **FOREIGN KEY** (`references`): una columna que apunta a la clave primaria de otra tabla. Expresa la **relación**, y la base rechaza una compra de un usuario que no existe.

## No repitas datos

Si el nombre del cliente estuviera en sus 50 compras, corregirlo serían 50 cambios, y bastaría olvidar uno para tener dos verdades. El nombre va en su propia tabla y las compras guardan solo el `id`. Eso es **normalizar**.

Las tres primeras reglas, en claro: un valor por celda; todo depende de la clave entera; y nada depende de algo que no sea la clave.

**Qué cedes:** lo que separas hay que volver a juntarlo al leer, con un `JOIN`. Más adelante, en Spring, `@ManyToOne` creará esta misma clave foránea por ti.
