En la web, el navegador pregunta y el servidor contesta. En un chat es el servidor quien tiene algo que decir. Hace falta una conexión que se quede abierta: un **WebSocket**.

## Quién tiene a quién

Con diez millones de personas conectadas no cabe todo en una máquina. Unos servidores llamados **pasarelas** solo mantienen conexiones. Si cada una lleva 100.000, son cien.

Ana está en la pasarela 3 y Luis en la 8. Para que el mensaje llegue:

```text
Ana → pasarela 3 → servicio de chat → guarda el mensaje
                          ↓
              tabla: ¿dónde está Luis? → pasarela 8 → Luis
```

**Primero se guarda y después se confirma.** Si le dices «enviado» a Ana antes de guardar y el servidor cae, el mensaje no existe y nadie lo sabe.

## Se cae una pasarela

Se cortan 100.000 conexiones y los móviles vuelven a conectar **a la vez**. Por eso cada uno espera un rato al azar, y más en cada intento fallido. Los mensajes no se pierden: están guardados.

Al volver, el móvil dice «tengo hasta el 41» y recibe del 42 en adelante. **Es la misma consulta para un corte de tres segundos que para un móvil apagado dos días.** No hace falta otro mecanismo para quien está desconectado; solo una notificación para avisarle.

## Entregado y leído

Son también números. Si Luis leyó hasta el 41, basta guardar `leido = 41` por persona y conversación, no una marca por mensaje. El número solo sube, así que un aviso repetido o atrasado no hace daño.

## En línea

Nadie avisa de que se queda sin cobertura. El móvil manda una señal cada cierto tiempo, por ejemplo 30 segundos, y se guarda con caducidad de 60. Si deja de llegar, caduca y sale «desconectado».

Avisar de cada cambio a todos los contactos es carísimo. Avisa solo a quien tiene esa conversación abierta.

## ¿Hace falta WebSocket?

Si solo habla el servidor, como en unos avisos, **SSE** es HTTP normal y más simple. Preguntar cada pocos segundos también vale con pocos usuarios.

**Qué cedes:** una conexión abierta ata a la persona a un servidor. Publicar una versión nueva obliga a desconectar a la gente poco a poco.

*De esta lección no hemos montado las pasarelas ni un WebSocket: es el diseño, con cifras de ejemplo.*

**En la entrevista:** «¿Y si el destinatario está desconectado?» «El mensaje ya está guardado. Al volver pide desde el último número que tiene».
