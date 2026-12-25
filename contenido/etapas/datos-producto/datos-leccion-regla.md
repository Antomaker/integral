Mismo método que con la clase: leer el encargo, buscar los datos y convertir cada regla en código.

## El encargo

> Una tabla `tarifas`. Cada tarifa se numera sola. Tiene una zona, obligatoria y no vacía, y un peso máximo en kilos, con un decimal, obligatorio y mayor que cero.

## Paso 1. Una columna por dato, con su tipo

```sql
create table tarifas (
    id   int generated always as identity primary key,
    zona varchar(50),
    peso numeric(5, 1)
);
```

## Paso 2. «Obligatorio» es `not null`

```sql
    zona varchar(50) not null,
    peso numeric(5, 1) not null
```

## Paso 3. Lo demás es un `check`

En Java escribías **el caso malo** y lanzabas una excepción. Aquí es al revés: `check` describe **lo que sí vale**.

| La regla | En Java, el caso malo | En SQL, lo que vale |
|---|---|---|
| no vacía | `zona.isBlank()` | `check (trim(zona) <> '')` |
| mayor que cero | `peso.signum() <= 0` | `check (peso > 0)` |

- `<>` significa «distinto de».
- `trim` quita los espacios de los lados, así que `'   '` también se rechaza.
- `''` es un texto vacío, y **no es lo mismo que `null`**. `not null` deja pasar `''`.

## Paso 4. Mira el límite

«Mayor que cero» excluye el cero: `>`. «Nunca negativo» lo incluye: `>=`. Es un solo carácter, y cambia lo que se puede guardar.

## El resultado

```sql
create table tarifas (
    id   int generated always as identity primary key,
    zona varchar(50) not null check (trim(zona) <> ''),
    peso numeric(5, 1) not null check (peso > 0)
);
```

Pruébala en tu cabeza con cuatro filas: una buena, una sin zona, una con zona `''` y una con peso 0. Solo debe entrar la primera.
