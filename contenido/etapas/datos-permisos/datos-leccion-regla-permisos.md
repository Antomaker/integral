Un encargo parecido a los tuyos, de principio a fin. Una biblioteca.

> El personal tiene turnos, y cada turno abre unas salas. Una persona puede tener varios turnos. La vista `salas_de_persona` dice qué salas abre hoy cada uno; quien esté de vacaciones, ninguna. El programa de la recepción, `recepcion`, lee la vista y apunta visitas, pero no puede cambiarlas.

`personal (id, nombre, de_vacaciones)` y `turnos (nombre)` ya existen.

## Paso 1. Las tablas de en medio

«Varios turnos» y «unas salas»: dos relaciones de muchos a muchos. La clave de dos columnas evita repetir:

```sql
create table personal_turnos (
    persona_id int  not null references personal (id) on delete cascade,
    turno      text not null references turnos (nombre),
    primary key (persona_id, turno)
);

create table turnos_salas (
    turno text not null references turnos (nombre) on delete cascade,
    sala  text not null,
    primary key (turno, sala)
);
```

## Paso 2. La vista

Se sigue el camino, se quita a quien no toca y se quitan los repetidos:

```sql
create view salas_de_persona as
select distinct p.nombre, ts.sala
from personal p
join personal_turnos pt on pt.persona_id = p.id
join turnos_salas ts on ts.turno = pt.turno
where not p.de_vacaciones;
```

## Paso 3. La cuenta del programa

Subraya los verbos: **lee** la vista, **apunta** visitas. «No puede cambiarlas» no se escribe: basta con no darlo.

```sql
grant select on salas_de_persona to recepcion;
grant insert on visitas to recepcion;
```

No hace falta darle las tablas de debajo. Una vista mira con los permisos de **su dueño**, así que sirve para enseñar una parte sin abrir el resto.

## Paso 4. Los casos que lo rompen

- Dos turnos que abren la misma sala: ¿sale una vez?
- Alguien de vacaciones que conserva sus turnos.
- Dar a alguien un turno que no existe.
- `grant all`: funciona todo, y la recepción puede vaciar la tabla.
