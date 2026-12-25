Tienes cuatro máquinas y añades la quinta. Hay que darle datos **sin parar** y sin moverlo todo. Que `hash % N` no sirve ya lo viste en «Repartir claves entre servidores».

## Muchos trozos pequeños

No hagas un trozo por máquina. Haz muchos más, por ejemplo mil, y reparte trozos. La quinta recibe unos doscientos, cincuenta de cada una:

- Se mueve lo justo, una quinta parte.
- Sale un poco de cada máquina, no todo de una.
- Si una máquina es el doble de grande, se le dan más.

Con trozos por rango, el que crece demasiado se **parte en dos** y una mitad se va. No sirve si lo que quema es una sola clave: no se puede partir una clave.

## Mover sin parar

1. Se copia el trozo mientras el antiguo sigue atendiendo.
2. Se envían los cambios que llegaron durante la copia.
3. Un instante de pausa, y se cambia el dueño en la tabla.
4. Se borra el antiguo.

Copiar gasta red y disco de máquinas que ya van cargadas. Se hace con un límite de velocidad y **antes** de llegar al tope: con el 95 % ocupado, mover trozos es lo que las tumba.

## ¿Quién sabe dónde está cada trozo?

| Quién | Cómo | Ejemplo |
|---|---|---|
| Un intermediario | La aplicación le habla a él | `mongos` en MongoDB |
| El cliente | Guarda la tabla, y se corrige si se equivoca | Redis Cluster contesta `MOVED` |
| Cualquier máquina | Reenvía a la que toca | Cassandra |

La tabla es pequeña, y si se pierde no se encuentra nada. Por eso se guarda en un grupo que vota, como el de «Más de la mitad».

## ¿Automático o a mano?

Una máquina va lenta. El sistema la da por muerta y empieza a mover sus trozos. Eso carga a las demás, que van más lentas… y también las da por muertas. Muchos equipos dejan que el sistema **proponga** y que una persona pulse.

## Tirar lo viejo

Partir por fecha tiene un regalo. En PostgreSQL 16, borrar un año de 100.000 pedidos con `delete` tardó 97 ms; separar la partición, 1,3 ms. Y no deja nada que limpiar.

```sql
alter table pedidos detach partition pedidos_2025;
```

**Qué cedes:** más trozos dan más flexibilidad y más que vigilar.

*Los pasos para mover son el diseño general; no hemos medido un traslado.*

**En la entrevista:** «¿Cuántas particiones pones?» «Bastantes más que máquinas, para poder repartirlas al crecer. Cambiar el número después suele obligar a mover todo».
