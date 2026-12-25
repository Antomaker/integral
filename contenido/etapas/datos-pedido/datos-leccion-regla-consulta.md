Seguimos con el recetario. La consulta se construye **por capas**, y cada capa se ejecuta antes de añadir la siguiente.

## El encargo

> Una vista `resumen` con una fila por receta: `receta` (su id), `cocinero` (el nombre), `gramos` (la suma) y `kcal` (el total). Las recetas sin ingredientes **también salen**, con ceros.

En cada fila de `usos` están los `gramos` del ingrediente y las `kcal` que tiene cada gramo.

## Paso 1. ¿De qué es cada fila?

«Una fila por receta». Esa es la tabla del `from`:

```sql
select r.id as receta
from recetas r;
```

Dos recetas, dos filas. Es el número que tiene que salir al final.

## Paso 2. Añade lo que siempre existe

Toda receta tiene cocinero: `join`.

```sql
select r.id as receta, c.nombre as cocinero
from recetas r
join cocineros c on c.id = r.cocinero_id;
```

Siguen saliendo dos. Bien.

## Paso 3. Añade lo que puede faltar

«Las recetas sin ingredientes también salen»: `left join`.

```sql
select r.id as receta, c.nombre as cocinero, u.gramos, u.kcal
from recetas r
join cocineros c on c.id = r.cocinero_id
left join usos u on u.receta_id = r.id;
```

Ahora hay una fila por ingrediente. Mira el resultado antes de sumar: si aquí falta algo, el total saldrá mal y no sabrás por qué.

## Paso 4. Junta cada receta en una fila

En el `group by` va lo que no se suma. Lo demás, dentro de `sum`:

```sql
select r.id as receta, c.nombre as cocinero,
       sum(u.gramos) as gramos,
       sum(u.gramos * u.kcal) as kcal
from recetas r
join cocineros c on c.id = r.cocinero_id
left join usos u on u.receta_id = r.id
group by r.id, c.nombre;
```

Vuelven a ser dos filas, como en el paso 1. La receta vacía dice `null`.

## Paso 5. «Con ceros», y ponle nombre

```sql
create view resumen as
select r.id as receta, c.nombre as cocinero,
       coalesce(sum(u.gramos), 0) as gramos,
       coalesce(sum(u.gramos * u.kcal), 0) as kcal
from recetas r
join cocineros c on c.id = r.cocinero_id
left join usos u on u.receta_id = r.id
group by r.id, c.nombre;
```
