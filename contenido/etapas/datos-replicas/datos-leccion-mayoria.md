Con dos bases, si se corta la red entre ellas, ninguna sabe si la otra ha caído. Con **tres**, sí: gana el lado que tenga dos.

MongoDB lo trae montado. Se llama *replica set*: una **primaria** y dos **secundarias** que se vigilan entre ellas.

{{paso 4}}

## Votar

Si la primaria deja de contestar, las demás **votan** a otra. Para ganar hace falta **más de la mitad del total**, no de las que quedan:

| Bases | Mayoría | Pueden caer |
|---|---|---|
| 2 | 2 | **0** |
| 3 | 2 | 1 |
| 4 | 3 | **1** |
| 5 | 3 | 2 |

Mira la de 2: peor que una sola, porque basta que caiga cualquiera. Y la de 4 aguanta lo mismo que la de 3. Por eso casi siempre son impares.

## Si no hay mayoría

De tres, caen dos. La que queda **deja de ser primaria** y contesta así a las escrituras:

```
not primary
```

Sigue teniendo los datos y se pueden leer, si lo pides. Pero no escribe: no puede saber si las otras dos han caído o están al otro lado de un cable cortado, vendiendo. Prefiere parar a que haya dos primarias.

## ¿Cuándo está guardado?

```javascript
db.pedidos.insertOne(pedido, { writeConcern: { w: "majority" } })
```

Contesta cuando lo tiene **la mayoría**. Así, cualquiera que pueda ganar una votación conoce a alguien que tiene ese pedido, y no se pierde. Es lo que hace MongoDB 8 en un grupo de tres si no dices nada.

Con `w: 1` contesta antes, en cuanto lo tiene la primaria. Si cae en ese momento, la nueva no lo conoce, y cuando la antigua vuelva **lo deshará**.

## Leer

De la primaria, salvo que digas otra cosa:

```javascript
db.productos.find().readPref("secondaryPreferred")
```

Con todo lo que has visto del retraso.

## Lo que cedes

Tres máquinas en vez de una, y cada escritura espera a otra. Durante la votación no se puede escribir: en una prueba en un solo equipo, la nueva primaria tardó **13 segundos**. Tu código tiene que reintentar.
