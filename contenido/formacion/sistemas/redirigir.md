Alguien pulsa el enlace corto. Tu servidor busca el código y contesta con una **redirección**: «está allí». El navegador va solo.

Hay dos respuestas posibles, y se diferencian en quién recuerda la dirección. Pulsamos cinco veces cada enlace en un navegador real:

| Respuesta | Clics | Llegan a tu servidor |
|---|---|---|
| `301` permanente | 5 | **1** |
| `302` temporal | 5 | **5** |
| `302` con `Cache-Control: private, max-age=90` | 5 | 1 |

Con el 301 el navegador se guarda la respuesta y no vuelve a preguntar. Ahorra trabajo, pero **no cuentas esos clics y no puedes cambiar el destino** para quien ya lo visitó. No hay forma de avisarle.

Si vas a enseñar estadísticas o a permitir cambios, `302`. Si el enlace es para siempre y no cuentas nada, `301`.

## Leer rápido

Hay unas cien lecturas por cada enlace nuevo, y unos pocos enlaces se llevan casi todas. Es el caso ideal para una caché: un enlace apenas cambia.

```text
navegador → balanceador → aplicación → caché → base de datos (solo si falta)
```

Si se borra un enlace por fraude, se borra también de la caché.

## Contar sin frenar

No sumes en la base antes de contestar: haces esperar al usuario, y un enlace famoso bloquea siempre la misma fila. Contesta, deja un aviso en una **cola** y que otro proceso sume por grupos.

## Qué se rompe

- **Cae la caché.** Todo va a la base. ¿Aguanta? Lo viste en «Cuánta caché hace falta».
- **Cae la base.** Los enlaces en caché siguen funcionando; crear nuevos, no. Es un buen reparto del daño.
- **Alguien acorta un enlace malicioso.** Límite de creación por usuario, revisión del destino y una forma de denunciarlo.

**Qué cedes:** con `302` pagas cada clic a cambio de saberlo y poder corregir. La cola hace que la cuenta llegue con unos segundos de retraso, y si se repite un aviso, puede contar de más.

**En la entrevista:** «¿301 o 302?» «Depende de si necesito contar o cambiar el destino. En un acortador comercial, 302».
