¿Qué manda la primaria a la réplica? No la tabla entera: sería enorme. Manda **lo que ha cambiado**, en orden.

Ya lo tenía escrito. Antes de tocar una tabla, PostgreSQL apunta el cambio en un diario, el **WAL**. Lo usa para recuperarse si se va la luz a mitad. Con réplicas, ese mismo diario se envía por la red, y la otra repite los pasos.

{{paso 1}}

MongoDB hace lo mismo con otro nombre: el **oplog**.

## Un número por cada punto

Cada posición del diario tiene un número que solo crece. En PostgreSQL se llama **LSN**:

```sql
select pg_current_wal_lsn();        -- en la primaria: 0/3000168
select pg_last_wal_replay_lsn();    -- en la réplica: hasta dónde ha llegado
```

Si son iguales, dicen lo mismo. Si no, la réplica va por detrás, y la diferencia dice cuánto.

No hace falta comparar las tablas. Basta comparar **por qué página del diario va cada una**.

## El orden es la mitad del trabajo

«Existencias a 6» y «existencias a 5» no se pueden aplicar al revés. Por eso es un diario y no un montón de notas. Con un solo diario y una sola primaria, el orden sale gratis. Cuando hay varios caminos, hay que ponerlo a mano: lo verás al final.

## Lo que cedes

El diario ocupa disco, y la primaria guarda lo que una réplica aún no ha leído si se lo pides. Una réplica apagada y olvidada puede **llenar el disco de la primaria**. Las que no se usan se quitan.
