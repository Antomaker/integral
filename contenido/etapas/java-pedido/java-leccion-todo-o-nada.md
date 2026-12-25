Lanzar una excepción no deshace lo que ya hiciste. Mira dónde se descuenta:

```java
for (Map.Entry<String, Integer> linea : pedido.entrySet()) {
    int hay = almacen.getOrDefault(linea.getKey(), 0);
    if (hay < linea.getValue()) {
        throw new RuntimeException("No queda " + linea.getKey());
    }
    almacen.put(linea.getKey(), hay - linea.getValue());   // ya está cambiado
}
```

Comprueba y descuenta **línea a línea**. Si la segunda falla, la primera ya se ha descontado.

{{paso 3}}

Y es un fallo traicionero: con un solo producto funciona, y con varios depende del orden en que se recorran.

## Primero todo, después todo

La solución no es deshacer. Es **no tocar nada hasta saber que todo va bien**:

1. Un recorrido que solo mira. Si algo falla, lanza; no se ha cambiado nada.
2. Otro recorrido que solo cambia. Si has llegado aquí, ya no puede faltar nada.

{{paso 4}}

Es lo mismo que hace el constructor de `Producto`, comprobar antes de guardar, pero con varios elementos.

## Lo que cedes

Recorres el pedido dos veces. Y esto solo protege **si nadie más toca el almacén** entre un recorrido y otro. Con muchos clientes a la vez hace falta que la base de datos lo garantice: es una **transacción**, y la verás en Spring y en Datos en este mismo capítulo.
