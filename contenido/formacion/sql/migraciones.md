La tabla ya tiene un millón de filas y gente usándola. Cambiarla es otra cosa.

## Lo que tarda y lo que no

Medido aquí, con un millón de filas:

| Cambio | Tiempo |
|---|---|
| añadir una columna con un valor fijo por defecto | 1 ms |
| añadirla con `default gen_random_uuid()` | 3,6 s |
| pasar `id` de `integer` a `bigint` | 2,7 s |

La primera solo apunta el valor. Las otras **reescriben la tabla**, y mientras tanto nadie puede leerla ni escribirla.

## Hasta uno rápido puede parar la web

`alter table` necesita la tabla para él solo un instante. Si hay una consulta larga en marcha, espera. Y **todos los que llegan después esperan detrás**, incluidos los que solo leen. Lo probamos: un simple `select` se quedó parado más de un segundo.

```sql
set lock_timeout = '2s';
alter table pedidos add column canal text not null default 'web';
```

Si no lo consigue en dos segundos, se retira y lo intentas luego.

## Índices sin parar

```sql
create index concurrently pedidos_estado on pedidos (estado);
```

Un `create index` normal deja leer, pero **no escribir**. Con `concurrently` se puede escribir. Tarda más, no puede ir dentro de una transacción y, si falla, deja un índice inválido que hay que borrar.

## Reglas nuevas en dos pasos

```sql
alter table pedidos add constraint total_razonable check (total < 100000) not valid;
alter table pedidos validate constraint total_razonable;
```

Con `not valid` se aplica ya a lo nuevo, sin revisar lo viejo. `validate` lo revisa después, dejando leer y escribir.

## Cambiar un nombre: ampliar y recoger

Durante el despliegue conviven la versión vieja y la nueva del programa. Si renombras la columna, la vieja se rompe:

1. Añade la columna nueva.
2. El programa escribe en las dos.
3. Copia los datos antiguos, por tandas.
4. El programa lee de la nueva.
5. En otro despliegue, borra la vieja.

Los cambios se guardan como archivos numerados en git y los aplica una herramienta, como Flyway. Un archivo ya aplicado no se edita: se escribe otro.

**Qué cedes:** cinco pasos en vez de uno. Con la web parada de noche y diez mil filas, no hacen falta.
