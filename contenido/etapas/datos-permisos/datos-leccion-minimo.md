Tu programa se conecta a la base con un usuario. Muchas veces es el administrador, porque así funcionó a la primera.

Entonces, si alguien encuentra un fallo en la web, puede hacer **todo lo que pueda tu programa**: leer las contraseñas o borrar las tablas.

Dale solo lo que usa. Se llama **menor privilegio**:

{{paso 5}}

```sql
grant select, insert on pedidos to tienda_web;
grant update (estado) on pedidos to tienda_web;
```

- `grant … on … to …` da permiso. `revoke … on … from …` lo quita.
- Se puede dar **por columnas**: `tienda_web` cambia el estado de un pedido, pero no su total.
- Lo que no das, está prohibido. Nadie ha escrito `delete`, así que no puede borrar.

```
ERROR:  permission denied for table pedidos
```

## Cada programa, su cuenta

El que hace informes no necesita correos:

```sql
grant select (id, pais) on clientes to informes;
```

Con eso, `select id, pais from clientes` funciona y `select * from clientes` **falla**: el asterisco pide también el correo.

## Las tablas nuevas

Un permiso se da sobre lo que existe hoy. Si mañana creas `devoluciones`, `tienda_web` no puede ni leerla hasta que se lo des. Molesta, y es lo correcto: el olvido acaba en un error visible y no en una fuga.

## Quién crea las tablas

La cuenta que **crea** una tabla es su dueña y puede con todo. Por eso conviene que haya dos: una para crear y cambiar tablas, que se usa al desplegar, y otra con lo justo, que usa la web todo el día.

## Lo que cedes

Cada función nueva puede necesitar un permiso más, y te enterarás por un error. A cambio, el día que entre alguien, encontrará casi todas las puertas cerradas.
