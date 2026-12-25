Ya tienes la imagen. ¿Dónde se ejecuta? Las dos respuestas usan **la misma**.

**Una máquina**, con un archivo que dice qué contenedores hay. Es **Docker Compose**:

```yaml
services:
  tienda:
    image: tienda:1.4
    restart: unless-stopped
  base:
    image: postgres:16
```

**Varias máquinas** y un programa que las gobierna. Es **Kubernetes**. No le dices qué hacer: le dices **cómo quieres que esté**. «Tres copias de la 1.4, siempre.» Si cae una, pone otra.

{{paso 4}}

| | Compose | Kubernetes |
|---|---|---|
| Cae un contenedor | vuelve a arrancar | vuelve a arrancar |
| Cae **la máquina** | cae todo | las copias pasan a otra |
| Publicar | un corte breve | de una en una, sin corte |
| Un pico | a mano | puede añadir copias solo |
| Para entenderlo | una tarde | meses, y alguien que lo cuide |

## La pregunta no es cuál es mejor

Es: **¿qué pasa si la máquina cae media hora?** Si la respuesta es «lo dice en la puerta y ya está», Compose basta, y sobra dinero para otra cosa.

Kubernetes compensa cuando hay varios servicios, varios equipos que publican sin pisarse y alguien **cuyo trabajo sea cuidarlo**. Con dos personas, se come el tiempo de hacer la tienda.

## Lo de en medio

La mayoría de tiendas no necesita ninguno de los dos. Hay servicios donde entregas la imagen, dices cuántas copias quieres y ellos ponen las máquinas. Pagas más por hora y no cuidas nada.

## La base, aparte

Las copias de la tienda son iguales y se pueden tirar. La base, no: tiene los datos. Meterla en el mismo sitio «ya que estamos» es la decisión que más se lamenta. Suele compensar una base gestionada, con sus réplicas y sus copias hechas por quien se dedica a eso.

## Lo que cedes

- **Compose**: un corte cuando falla la máquina, a cambio de entenderlo todo.
- **Kubernetes**: aguanta y crece, a cambio de un sistema que también falla y que hay que saber arreglar.
- **Gestionado**: dinero, y depender de quien lo lleva.
