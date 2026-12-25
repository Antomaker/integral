Tener una réplica no basta. Alguien tiene que **darse cuenta** de que la primaria ha caído y **darle el mando** a la réplica. Se llama conmutación, o *failover*.

## Darse cuenta

Un vigilante pregunta cada pocos segundos: «¿respondes?». Son las **comprobaciones de salud**.

No actúa al primer silencio, porque una red lenta también calla. Espera a varios seguidos, por ejemplo tres. Sin vigilante, te enteras cuando escriben los clientes.

## Dar el mando

La réplica se **promueve**: deja de ser de solo lectura y acepta escrituras. La aplicación pasa a hablar con ella.

Puede hacerlo una persona, que tarda lo que tarde en despertarse, o un programa, en segundos. En la nube suele venir hecho: es lo que compras cuando activas «alta disponibilidad».

{{paso 4}}

## Dos primarias a la vez

El vigilante dice que la primaria ha caído. ¿Y si solo se cortó la red entre ellos?

La réplica toma el mando. La antigua sigue viva, sigue aceptando pedidos y nadie se lo ha dicho. Una guarda el 1004, la otra el 1005, y ninguna tiene los dos. Juntarlas después se hace a mano.

La regla es **apagar o aislar a la antigua antes de promover a la nueva**. Y cuando vuelve, vuelve como réplica.

## Lo que cedes

- **A mano**: sencillo y sin sustos, pero tu RTO depende de quién esté despierto.
- **Automático**: segundos, pero añades un sistema que puede equivocarse. Una conmutación innecesaria también corta el servicio.

En los dos casos, si no lo ensayas, no sabes cuánto tarda.
