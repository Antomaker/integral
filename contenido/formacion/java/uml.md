Un diagrama de clases es un plano que se lee en segundos. Solo necesitas unos pocos símbolos.

## La caja

Nombre, atributos y métodos. Delante, quién lo ve: `+` público, `-` privado, `#` protegido y `~` de paquete. Una clase **abstracta** lleva el nombre en cursiva o `{abstract}`, y sus métodos abstractos van en cursiva. Una interfaz lleva `«interface»`.

## Las líneas

| Relación | Se lee | Dibujo |
|---|---|---|
| Herencia | es un | línea continua, triángulo hueco |
| Realización | cumple el contrato | discontinua, triángulo hueco |
| Asociación | conoce a | línea continua |
| Agregación ◇ | tiene, pero vive sin mí | rombo vacío |
| Composición ◆ | es parte de mí | rombo relleno |
| Dependencia | lo usa un momento | discontinua, flecha abierta |

El rombo va del lado del **todo**. La prueba para distinguirlos: si borro el todo, ¿mueren las partes? Un `Pedido` y sus líneas, sí: ◆. Un equipo y sus jugadores, no: ◇. Y cada línea del pedido solo **conoce** a su producto: asociación.

## Los números

`1` uno, `0..1` quizá uno, `0..*` los que sean, `1..*` al menos uno. El número se escribe junto a la clase que cuenta: en «un cliente tiene 0..* pedidos» va al lado de `Pedido`.

## Cuando importa el orden

El diagrama de **secuencia** muestra las llamadas en el tiempo. Cada objeto tiene una **línea de vida** vertical, y los mensajes van de una a otra hacia abajo.

**Qué cedes:** un diagrama envejece en cuanto cambia el código. Dibuja lo que ayuda a decidir, no cada getter.
