Una persona puede tener varios roles, y cada rol da varios permisos.

Crea:

- **`usuarios_roles`** (`usuario_id`, `rol`): no admite el mismo rol dos veces para la misma persona, ni roles que no existen. Si se borra un usuario, se van sus filas.
- **`roles_permisos`** (`rol`, `permiso`): no admite el mismo permiso dos veces en un rol, ni roles que no existen.
- La vista **`permisos_de_usuario`** (`correo`, `permiso`): lo que puede hacer cada usuario **activo**, sin filas repetidas.

`usuarios` y `roles` ya están. El taller meterá los datos.
