Envías «Hola». La red falla y el móvil no sabe si llegó. Si no lo reenvía, quizá se pierda. Si lo reenvía, quizá salga dos veces. Y si llega tarde, saldrá detrás del siguiente.

Se arregla con dos números: uno evita repetidos y otro da el orden.

## Que no se repita

El móvil inventa un identificador **antes** de enviar, y lo conserva en cada reintento. La base no admite dos iguales:

```sql
create table mensajes (
  conversacion int, numero bigint, id_cliente uuid not null, texto text not null,
  primary key (conversacion, numero),
  unique (conversacion, id_cliente)
);
```

## Que tenga un orden

La hora no sirve: el reloj de cada móvil dice una cosa. Cada conversación lleva su contador, y se suma y se guarda en la misma orden:

```sql
with n as (
  update conversaciones set ultimo = ultimo + 1 where id = 1 returning ultimo
)
insert into mensajes select 1, ultimo, :id_cliente, :texto from n
returning numero;
```

El `update` bloquea la fila de esa conversación, así que los mensajes se numeran de uno en uno. Con 20 conexiones a la vez y 4.000 mensajes salieron 4.000 números seguidos, sin huecos ni repetidos. Al reenviar el mismo `id_cliente` da error de clave repetida **y el contador no avanza**. El servidor busca entonces el mensaje que ya tenía y contesta con su número.

## Mostrarlo bien

Al que recibe pueden llegarle el 1, el 3 y luego el 2. Guarda lo adelantado hasta que llegue lo que falta:

```ts
class Conversacion {
  private siguiente = 1;
  private enEspera = new Map<number, Mensaje>();

  recibir(mensaje: Mensaje): Mensaje[] {
    if (mensaje.numero < this.siguiente) return [];
    this.enEspera.set(mensaje.numero, mensaje);
    const listos: Mensaje[] = [];
    for (let m = this.enEspera.get(this.siguiente); m; m = this.enEspera.get(this.siguiente)) {
      listos.push(m);
      this.enEspera.delete(this.siguiente++);
    }
    return listos;
  }
}
```

Llegan 1, 3, 3, 4, 1, 2, 5. Muestra 1; espera; y al llegar el 2, suelta 2, 3 y 4 juntos. Los repetidos no salen.

Si el que falta tarda, no esperes siempre: pide al servidor «dame desde el 2».

**Qué cedes:** el orden es **por conversación**, no de todo el sistema. Es lo que la gente nota, y permite repartir conversaciones entre servidores. Un grupo enorme sí se queda en una sola fila.

**En la entrevista:** «¿Entrega exactamente una vez?» «La red no lo da. Reintento hasta que me confirmen, y descarto repetidos por identificador. El efecto es que se ve una vez».

*El orden sigue el módulo [Design Walkthroughs](https://learnsystem.design/learn/design-walkthroughs/) de sysdojo (en inglés), con un laboratorio para cada diseño. El texto, el código y las cifras son de aquí.*
