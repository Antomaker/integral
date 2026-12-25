¿Qué puede hacer Ana? El camino es usuario → rol → permiso:

{{paso 3}}

```sql
select distinct u.correo, rp.permiso
from usuarios u
join usuarios_roles ur on ur.usuario_id = u.id
join roles_permisos rp on rp.rol = ur.rol
where u.activo;
```

Dos detalles que cambian el resultado:

- **`distinct`** quita las filas repetidas. Si dos roles de Ana dan `pedidos:ver`, sin él sale dos veces.
- **`where u.activo`**: quien está de baja no puede nada, aunque conserve sus roles.

Esto se pregunta en muchos sitios. Se guarda como **vista**, y la regla del `activo` queda escrita una sola vez:

```sql
create view permisos_de_usuario as
select distinct …
```

## No tener permiso es no salir

La consulta devuelve lo que **sí** se puede. Si una fila no está, es que no. Nunca al revés: una lista de prohibiciones deja pasar todo lo que se te olvidó prohibir.

## El permiso no basta

Luis es cliente y tiene `pedidos:ver`. ¿Puede ver el pedido 7? Depende: **¿es suyo?**

```sql
select * from pedidos where id = 7 and cliente_id = 42;
```

El `42` es el cliente que ha entrado, no uno que venga en la petición. Si no es suyo, no sale ninguna fila y se contesta `404`.

Olvidar esa segunda condición es uno de los fallos más comunes en las API. Basta con cambiar el 7 por un 8 en la dirección para ver el pedido de otro.

## Lo que cedes

«Es suyo» no cabe en la tabla de permisos. Hay que acordarse en cada consulta, y ningún rol te avisará si lo olvidas.
