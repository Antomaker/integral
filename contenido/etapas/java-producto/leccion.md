La tienda empieza por una pregunta: **¿qué es un producto?** Para el catálogo es un nombre y un precio. Lo demás, de momento, estorba.

## El dato suelto no se defiende

```java
String nombre = "Taza";
double precio = -5;   // compila, y la tienda acaba de pagar por vender
```

El fallo no avisa aquí: aparece semanas después, en una factura. Hace falta que el nombre y el precio viajen **juntos** y que alguien vigile que tengan sentido.

## A dónde vas

Al final de esta etapa escribirás una clase `Producto` con la que **no pueda existir un producto inválido**. No hace falta que sepas hacerlo ya. El camino:

1. **Clase y objeto**: juntar datos y comportamiento.
2. **Constructores**: cómo nace un objeto.
3. **Get y Set**: quién puede tocarlo y quién lo vigila.
4. **Valores que no cambian**: el dinero y los objetos que no se modifican.
5. **De la regla al código**: un reto parecido al tuyo, resuelto paso a paso.
