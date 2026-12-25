Completa la clase `Producto` para que **no pueda existir un producto inválido**.

- El constructor recibe el nombre y el precio.
- Un nombre vacío o en blanco lanza `IllegalArgumentException`.
- Un precio negativo lanza `IllegalArgumentException`. Cero sí vale: hay muestras gratis.
- `conDescuento(int porcentaje)` devuelve **otro** producto con el precio rebajado, redondeado a dos decimales. El original no cambia.

Para el redondeo: `valor.setScale(2, RoundingMode.HALF_UP)`.
