¿Cómo sabes que las dos copias dicen lo mismo? Mirándolo, cada cierto tiempo. Se llama **reconciliar**. Un encargo parecido al del reto: dos listas de invitados.

> `puerta` es la lista de la entrada y `mesa`, la del comedor. Saca a quien no coincida: si falta en la mesa, si sobra en ella, o si tiene otro menú. El `menu` puede estar sin elegir (`null`).

| | puerta | mesa |
|---|---|---|
| Ana | pescado | pescado |
| Luis | carne | *(no está)* |
| Eva | *(no está)* | carne |
| Iván | *null* | carne |
| Sara | *null* | *null* |

## Paso 1. Que no se pierda nadie

`join` enseña solo a quien está en las dos. `left join`, a todos los de la izquierda: perdería a Eva. **`full join`** trae a todos los de las dos, y rellena con `null` el lado que falte:

```sql
select p.nombre, m.nombre
from puerta p
full join mesa m on m.nombre = p.nombre;
```

## Paso 2. Un nombre que siempre esté

Luis tiene `m.nombre` a `null`, y Eva, `p.nombre`. `coalesce` da el primero que no sea `null`:

```sql
select coalesce(p.nombre, m.nombre) as nombre
```

## Paso 3. Ponerle palabra

**`case`** es el `if` de SQL. Mira las condiciones en orden y se queda con la primera que se cumpla:

```sql
case
    when m.nombre is null then 'falta'
    when p.nombre is null then 'sobra'
    else 'otro menú'
end as problema
```

## Paso 4. Quitar a los que coinciden

La tentación es `where p.menu <> m.menu`. Con `null` no funciona: `null <> 'carne'` no es verdadero, es `null`, y el `where` tira esa fila. Se escaparía Iván.

**`is distinct from`** compara como lo haría una persona:

| | `<>` | `is distinct from` |
|---|---|---|
| carne y pescado | verdadero | verdadero |
| `null` y carne | `null` | **verdadero** |
| `null` y `null` | `null` | **falso** |

```sql
where p.nombre is null
   or m.nombre is null
   or p.menu is distinct from m.menu;
```

## Paso 5. Compruébalo con la tabla

Luis, falta. Eva, sobra. Iván, otro menú. Ana y Sara no salen: coinciden.

Las dos primeras líneas del `where` parecen sobrar, porque a Luis ya lo cazaría la tercera. Sara dice que no: si ella **faltara** en la mesa, sería `null` contra `null`, y nadie la echaría de menos.

## Y después, ¿qué?

Encontrar no es arreglar. Antes hay que decidir **cuál de las dos tiene razón**, y casi siempre es una fija: el original. Si ninguna manda, cada diferencia la mira una persona.
