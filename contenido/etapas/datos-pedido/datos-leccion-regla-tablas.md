Un encargo parecido al tuyo, resuelto entero.

## El encargo

> Un recetario. Cada receta es de un cocinero, siempre. Lleva varios ingredientes, con sus gramos: 1 como mínimo. Un ingrediente no se repite en la misma receta. Al borrar una receta desaparece su lista de ingredientes, pero **no se puede borrar un ingrediente que se esté usando**.

Las tablas `cocineros` e `ingredientes` ya existen, cada una con su `id`.

## Paso 1. ¿Cuántos a cada lado?

- Un cocinero, muchas recetas: una columna `cocinero_id` en `recetas`.
- Una receta, muchos ingredientes; un ingrediente, muchas recetas: una tabla en medio, `usos`.

```sql
create table recetas (
    id          int generated always as identity primary key,
    cocinero_id int
);

create table usos (
    receta_id      int,
    ingrediente_id int,
    gramos         int
);
```

## Paso 2. Cada `_id` apunta a algún sitio

«Es de un cocinero, **siempre**» son dos reglas: que exista y que no falte.

```sql
    cocinero_id int not null references cocineros (id)
```

## Paso 3. Qué pasa al borrar

Se decide columna por columna:

- «Al borrar una receta desaparece su lista»: `receta_id` lleva `on delete cascade`.
- «No se puede borrar un ingrediente que se esté usando»: `ingrediente_id` no lleva nada. Negarse es lo que hace la base por defecto.

## Paso 4. Qué no se repite

«Un ingrediente no se repite **en la misma receta**»: la clave son las dos columnas. Como es clave primaria, ninguna de las dos puede faltar y sobra el `not null`.

## El resultado

```sql
create table recetas (
    id          int generated always as identity primary key,
    cocinero_id int not null references cocineros (id)
);

create table usos (
    receta_id      int references recetas (id) on delete cascade,
    ingrediente_id int references ingredientes (id),
    gramos         int not null check (gramos >= 1),
    primary key (receta_id, ingrediente_id)
);
```

Fíjate en `gramos`: `check` solo no basta, porque deja pasar lo que falta.
