Una copia estuvo apagada una hora. Al volver le faltan cambios. Hay tres formas de devolvérselos, y se usan juntas.

1. **Notas pendientes** (*hints*). Quien no pudo entregarle un cambio lo apunta y se lo da al volver. Solo se guardan un tiempo, tres horas en Cassandra de fábrica: si no, llenarían el disco.
2. **Al leer.** Si preguntas a dos y una trae algo viejo, se le manda lo nuevo. Repara lo que se lee; lo que nadie pide sigue mal.
3. **Comparar todo**, cada cierto tiempo.

## Comparar sin enviarlo todo

Mil millones de filas y quizá difieran diez. Mandarlas todas es absurdo. Se usa un **árbol de Merkle**: cada fila tiene su *hash*; cada dos *hashes* se resumen en otro, y así hasta que queda uno arriba.

```text
¿Coinciden los de arriba?  Sí → todo es igual, se acabó.
                           No → baja solo por la mitad que no coincide.
```

Lo probamos con 1.024 filas y una distinta: la encontró con **21 comparaciones**. Al doblar las filas, son solo dos más. Git usa la misma idea para saber qué carpetas han cambiado.

## El borrado que vuelve

Tres copias. Borras una fila, pero la tercera está apagada. Vuelve, y al comparar: dos no la tienen y una sí. ¿La borraron, o es nueva y les falta? **No se distingue.** La reparación la copia de vuelta y el cliente que se dio de baja reaparece.

Por eso borrar es **escribir una marca**, la lápida (*tombstone*): «borrada, a tal hora». La marca gana al dato viejo.

Las lápidas ocupan y hay que quitarlas alguna vez. Cassandra espera diez días de fábrica, y de ahí sale una regla: **hay que reparar todo antes de que caduquen**. Si una copia pasa más tiempo apagada, no se la devuelve tal cual: se vacía y se llena de nuevo.

**Qué cedes:** reparar gasta disco y red, y se tiende a dejar para luego. Dejarlo es lo que resucita datos.

*El árbol se ejecutó. Lo de Cassandra sale de su documentación: aquí no la hemos montado.*

**En la entrevista:** «¿Por qué una base distribuida no borra de verdad?» «Porque una copia que no se enteró devolvería el dato. La lápida deja constancia del borrado».
