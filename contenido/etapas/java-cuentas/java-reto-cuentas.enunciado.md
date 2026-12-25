Escribe las cuentas de la tienda. `record Pedido(long id, long cliente, boolean archivado)` ya está: no lo cambies.

**`Cuenta`**, la madre:

- No se puede crear a secas, y solo la heredan `Visitante`, `Cliente` y `Empleado`. De esas tres no hereda nadie.
- Recibe el nombre y lo devuelve con `nombre()`. Si es `null` o está en blanco, lanza `IllegalArgumentException`.
- `puedeVer(pedido)`: un pedido **archivado no lo ve nadie**. Con los demás, decide cada tipo de cuenta. Ninguna hija puede cambiar este método.

**Las hijas:**

- `new Visitante()` se llama `visitante` y no ve ningún pedido.
- `new Cliente(nombre, id)` ve los pedidos cuyo `cliente` es su `id`.
- `new Empleado(nombre, permisos)` recibe un `Set<String>`. Ve los pedidos si tiene el permiso `pedidos:leer`. Si alguien cambia ese conjunto después, el empleado no se entera.

**`Cuenta.saludo(cuenta)`**, estático, con un `switch`:

- visitante: `Entra en tu cuenta`
- cliente: `Hola, Ana`
- empleado: `Luis · 2 permisos` (el número, sin cambiar la palabra)
