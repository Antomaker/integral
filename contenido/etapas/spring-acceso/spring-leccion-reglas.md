El portero sabe quién es cada uno. Ahora, qué puerta le abre.

{{paso 4}}

| Llega | Contesta |
|---|---|
| a una ruta pública | pasa, sin preguntar nada |
| sin token, o con uno que no vale | `401`: no sé quién eres |
| con un token bueno, pero sin el rol | `403`: sé quién eres, y no |
| con un token bueno y el rol | pasa |

El orden es ese. Contestar `403` a quien no ha entrado confunde: quizá sí podría, si se identificara.

## Cerrado por defecto

Hay dos formas de escribir las reglas:

- «`/admin` está cerrado». Todo lo demás, abierto.
- «`/productos` está abierto». Todo lo demás, **cerrado**.

Con la primera, la ruta que añadas mañana nace abierta y nadie se dará cuenta. Con la segunda, nace cerrada: alguien protestará el primer día y la abrirás a propósito.

## El método también cuenta

`GET /productos/1` es público. `DELETE /productos/1`, no. Es la misma ruta. Una regla que solo mire la ruta deja borrar a cualquiera.

## Lo que la ruta no sabe

El portero puede decidir que los clientes entran en `/pedidos/7`. No puede saber si el 7 **es suyo**: eso está en la base. Se comprueba dentro, con el usuario que ha dejado apuntado:

```java
@GetMapping("/pedidos/{id}")
public ResponseEntity<PedidoVisto> uno(@PathVariable Long id, @RequestAttribute Long usuario) {
    … buscar por id y por usuario …
}
```

Nunca con un `usuario` que venga en la ruta o en el cuerpo: ese lo escribe quien llama.

## Lo que cedes

Dos sitios que mirar para saber quién puede hacer algo: las reglas de la puerta y las de dentro. Es a propósito. Si un día falla una, queda la otra.
