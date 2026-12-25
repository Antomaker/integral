Ana es de atención al cliente. Puede ver pedidos y devolverlos. Lo fácil es apuntarlo en Ana: `puede_devolver boolean`.

Entra Marta en el mismo puesto y hay que recordar las seis cosas que podía Ana. Cambia el puesto y hay que repasar a todos.

Los permisos no son de las personas. Son de los **puestos**:

{{paso 2}}

Una persona puede tener varios roles, y un rol lo tienen varias personas. Es **muchos a muchos**, y no cabe en una columna: hace falta una tabla en medio, como las líneas entre pedidos y productos.

```sql
create table roles (
    nombre text primary key
);

create table usuarios_roles (
    usuario_id bigint not null references usuarios (id) on delete cascade,
    rol        text   not null references roles (nombre),
    primary key (usuario_id, rol)
);

create table roles_permisos (
    rol     text not null references roles (nombre) on delete cascade,
    permiso text not null,
    primary key (rol, permiso)
);
```

- La **clave primaria de dos columnas** impide dar el mismo rol dos veces.
- **`on delete cascade`**: si se borra el usuario, se van sus filas de aquí. Sin eso, la clave foránea impediría borrarlo.

Fíjate en que `usuarios_roles` **no** lo lleva en `rol`. Borrar un rol que alguien tiene no debe pasar en silencio.

## Permisos con verbo

`pedidos:devolver` dice más que `admin`. El código pregunta por el **permiso**, y qué roles lo tienen se cambia con un `insert`, sin tocar el programa.

`on delete cascade` es cómodo en tablas como estas, que solo apuntan quién tiene qué. En `pedidos` sería una trampa: borrar un cliente borraría sus compras.

## En MongoDB

Son pocos y se leen siempre con el usuario, así que van dentro:

```js
{ correo: "ana@tienda.example", roles: ["atencion", "almacen"] }
```

Una lectura y listo. Pero nadie comprueba que `"atencion"` exista: escribir `"atencoin"` no da ningún error.

## Lo que cedes

Para saber qué puede Ana hay que cruzar dos tablas. Se hace en casi cada petición, y por eso suele llevarse apuntado en la sesión: de ahí sale un problema nuevo, que verás en Spring.
