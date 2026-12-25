La primera idea es una columna `contrasena text`. Un día alguien copia la tabla, por una copia de seguridad mal guardada o un fallo de la web. Ahora tiene las contraseñas de todos, y muchos usan **la misma** en el correo.

La regla es rara: **no debes poder saber la contraseña de nadie**. Ni tú.

## Guardar la huella

Un **hash** convierte un texto en otro, y no tiene vuelta atrás. Se guarda el hash. Cuando Ana entra, se calcula el de lo que ha escrito y se comparan.

{{paso 1}}

No vale cualquier hash. Los rápidos, como SHA-256, están pensados para comprobar archivos: quien robe la tabla puede probar muchísimas contraseñas por segundo. Para contraseñas hay funciones **lentas a propósito**, como `bcrypt` o `argon2`. A Ana le da igual esperar una décima. A quien tiene que probar millones, no.

## La sal

Si Ana y Luis usan la misma contraseña, ¿tendrán el mismo hash? Con una **sal**, no: es un trozo al azar, distinto para cada uno, que se mezcla antes de calcular. Así, descubrir una no descubre las iguales.

`bcrypt` la genera solo y la guarda dentro del resultado:

```
$2a$12$R9h/cIPz0gi.URNNX3kh2OPST9/PgBkqquzi.Ss7KIUgO2t0jWMUW
 │   │  └ sal (22 caracteres) y huella (31)
 │   └ coste: cada +1 duplica el tiempo
 └ versión
```

Por eso la columna es `text`, y por eso no hace falta otra para la sal.

```sql
create table usuarios (
    id     bigint generated always as identity primary key,
    correo text not null,
    clave  text not null,
    activo boolean not null default true
);
create unique index usuarios_correo on usuarios (lower(correo));
```

## Dar de baja no es borrar

`activo` está porque Ana tiene pedidos. Si borras su fila, o se van con ella o la clave foránea te lo impide. Se la desactiva: no entra, y su historia sigue.

## Lo que cedes

Si Ana olvida su contraseña, no puedes recordársela: solo darle una nueva. Si una web te manda por correo la que tenías, la guarda de forma que se puede leer.
