**Son dos relaciones de muchos a muchos**, y cada tabla de en medio tiene solo dos columnas. ¿Qué pareja no se puede repetir en cada una?
---
**La clave primaria puede ser de dos columnas**: `primary key (a, b)`. Y cada columna que apunta a otra tabla lleva su `references`.

**«Si se borra un usuario, se van sus filas»** se dice en esa misma línea, detrás del `references`.
---
**La vista** sigue el camino usuario → rol → permiso con dos `join`. Después, quita a quien no está activo.

**Si un permiso sale dos veces**, es que dos roles de esa persona lo dan. Hay una palabra junto al `select` que quita repetidos.
---
**Casi el código.**

- `usuario_id int not null references usuarios (id) on delete cascade`
- `primary key (usuario_id, rol)`
- `select distinct u.correo, rp.permiso`
- `join roles_permisos rp on rp.rol = ur.rol`
