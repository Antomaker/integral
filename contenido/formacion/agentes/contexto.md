El modelo **no recuerda nada** entre peticiones. En cada una lee todo lo que le mandas: instrucciones, conversación, archivos y resultados. Eso es el **contexto**, y tiene un tamaño máximo, la *ventana*.

Un chat parece tener memoria porque el programa reenvía la conversación entera cada vez.

## Lo que cuesta

Un agente da varias vueltas, y en cada una vuelve a leer lo anterior. Si empieza con 5.000 tokens y cada vuelta añade 2.000:

| Vueltas | Tokens leídos en total |
|---|---|
| 1 | 5.000 |
| 5 | 45.000 |
| 10 | 140.000 |

El doble de vueltas cuesta el triple. Es una cuenta, sin contar la caché.

La **caché de prompt** abarata lo que se repite: si el principio de la petición es idéntico, se lee a una fracción del precio, por norma una décima parte. Por eso lo fijo va delante y lo que cambia, al final. Una fecha en la primera línea la anula.

## Lleno no es mejor

Un contexto enorme con cosas que no vienen al caso despista. Señales: repite, se contradice u olvida algo que ya decidisteis.

| Situación | En Claude Code |
|---|---|
| Cambias de tarea | `/clear`: conversación nueva |
| Sigues en la misma y es larga | `/compact`: la resume |
| Quieres ver qué ocupa sitio | `/context` |
| Hay que leer muchos archivos | Un subagente, que devuelve solo la conclusión |

Al resumir se pierde detalle. Lo que no se puede perder va a un archivo.

**Qué cedes:** cuanto menos contexto, más barato y centrado; si te pasas recortando, el modelo adivina lo que falta.

**En la entrevista:** «¿Cómo recuerda un chatbot lo que dije antes?» «No lo recuerda: el programa le reenvía la conversación en cada petición».
