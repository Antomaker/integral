Otro encargo completo, parecido al tuyo. Esta vez, un gimnasio.

> La tabla `visitas` tiene 300.000 filas. La app hace solo estas dos consultas, y las dos van lentas. Arréglalas sin dejar índices que sobren.
>
> 1. Las 5 últimas visitas de un socio.
> 2. Un socio por su matrícula, escrita en mayúsculas o en minúsculas. No puede haber dos iguales.
>
> Alguien creó antes un índice sobre `visitas (sala)`. El gimnasio tiene 2 salas y nadie busca por ellas.

## Paso 1. Escribe cada consulta

No empieces por las columnas, empieza por el SQL:

```sql
select * from visitas where socio_id = 7 order by entrada desc limit 5;

select * from socios where upper(matricula) = 'AB12';
```

## Paso 2. Pregunta el camino

```sql
explain select * from visitas where socio_id = 7 order by entrada desc limit 5;
```

Sale `Seq Scan`, `Filter` y `Sort`: recorre, descarta y ordena. Las tres cosas sobran.

## Paso 3. Primero el `=`, después el orden

Se compara `socio_id` y se ordena por `entrada`:

```sql
create index visitas_socio_entrada on visitas (socio_id, entrada desc);
```

Solo con `(socio_id)` desaparecería el `Seq Scan`, pero seguiría el `Sort`. Al revés, `(entrada, socio_id)`, tendría que pasar por las visitas de todos.

## Paso 4. Indexa lo que buscas, no la columna

La consulta usa `upper(matricula)`. El índice también. Y «no puede haber dos iguales» es `unique`:

```sql
create unique index socios_matricula on socios (upper(matricula));
```

## Paso 5. Quita lo que cobra y no ayuda

```sql
drop index visitas_sala;
```

## Paso 6. Vuelve a preguntar

`explain` otra vez. Ahora dice `Index Scan` con `Index Cond`, sin `Filter` y sin `Sort`. Si no lo dice, el índice no sirve, por muy bien que suene su nombre.
