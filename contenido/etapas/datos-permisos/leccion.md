Tu API funciona. Hoy cualquiera que conozca la dirección puede leer todos los pedidos, cambiar precios y borrar productos.

Hay dos preguntas distintas, y se confunden a menudo:

| Pregunta | Se llama | Si falla |
|---|---|---|
| **¿Quién eres?** | autenticación | `401` |
| **¿Puedes hacer esto?** | autorización | `403` |

Entrar con la contraseña de Ana contesta la primera. Que Ana pueda cambiar un precio es la segunda.

En la siguiente etapa, Spring hará las preguntas. Pero las **respuestas** están en la base, y hay que diseñarlas antes.

## A dónde vas

1. **La contraseña**: cómo se guarda algo que no debes saber.
2. **Roles**: dar permisos a puestos, no a personas.
3. **La pregunta**: ¿puede Ana devolver este pedido?
4. **Texto que se vuelve código**: la inyección SQL.
5. **Tu programa también es un usuario**: darle lo justo.

## Lo que cedes

Cada permiso que separas es una decisión más que alguien mantendrá. Una tienda de dos personas con quince roles está peor que con dos: nadie sabe ya quién puede qué.
