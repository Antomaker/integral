La tienda vende, los pedidos se guardan enteros y nadie se lleva dos veces la última taza. Todo eso vive en **un disco**. Los discos se rompen, los servidores se apagan y alguien, algún día, ejecuta un `delete` sin `where`.

No puedes evitarlo. Puedes decidir **qué pasa después**, y eso se decide con dos preguntas.

## ¿Cuánto tiempo puedes estar parado?

Se llama **RTO** (*Recovery Time Objective*). Cuenta desde que cae hasta que vuelves a vender.

## ¿Cuántos datos puedes perder?

Se llama **RPO** (*Recovery Point Objective*). Cuenta hacia atrás: desde que cae hasta el último dato que se salva.

| | RTO | RPO |
|---|---|---|
| «Volvemos mañana con la copia de anoche» | un día | un día de pedidos |
| «Volvemos en un minuto y no falta nada» | un minuto | cero |

Son **independientes**. Puedes volver en un minuto habiendo perdido pedidos, o tardar un día y no perder ninguno.

No los elige quien programa. Los elige el negocio, sabiendo lo que cuesta cada uno. Tu trabajo es ponerle precio.

## A dónde vas

1. **La copia de anoche**: lo mínimo, y lo que no cubre.
2. **La réplica**: una segunda base que va copiando.
3. **Esperar o no esperar**: la decisión que fija cuántos pedidos pierdes.
4. **El relevo**: quién se da cuenta y quién toma el mando.
5. **Reintentar sin duplicar**: lo que le toca a tu código.

## Lo que cedes

Cada minuto menos de RTO y cada dato menos de RPO se paga con dinero, con lentitud o con complejidad. Pedir «cero y cero» sin mirar el precio no es exigente: es no haber decidido.
