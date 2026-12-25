El tiempo entre que la primaria guarda algo y la réplica lo tiene se llama **retraso** (*lag*).

Con todo en calma, suele ser tan corto que no lo ves. Crece cuando:

- hay muchas escrituras seguidas, como una carga nocturna;
- la réplica está ocupada con un informe largo;
- la red entre las dos va mal.

{{paso 2}}

No es un fallo. Es el precio de no esperar: la copia **asíncrona** que ya conoces.

## Cómo se mira

En la primaria, una fila por réplica:

```sql
select application_name, state, replay_lag
from pg_stat_replication;
```

En la réplica, cuánto hace del último cambio aplicado:

```sql
select now() - pg_last_xact_replay_timestamp();
```

Cuidado con esta última: si nadie escribe en la primaria, **crece aunque esté al día**. A las cuatro de la mañana dirá «una hora» y no pasará nada.

## Cuándo avisar

No cuando haya retraso, sino cuando pase de lo que has prometido. Si dijiste «como mucho se pierden 30 segundos de pedidos», el aviso va a los 30: ese retraso **es** lo que perderías si la primaria cayera ahora.

Y si una réplica se queda muy atrás, se deja de leer en ella hasta que alcance.

## Lo que cedes

Más réplicas reparten las lecturas, **no las escrituras**: cada una repite todas las de la primaria. Si lo que no da abasto es escribir, otra réplica no ayuda nada.
