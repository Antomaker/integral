Tu clase `Producto` se protege sola, pero vive en memoria: al cerrar el programa desaparece. Una **base de datos** la guarda de forma permanente, y deja buscarla después.

Hay un problema: **la base de datos no conoce tu constructor**. Las reglas hay que volver a decidirlas ahí.

## La tabla

Una base relacional guarda los datos en tablas, parecidas a una hoja de cálculo:

| id | nombre | precio |
|---|---|---|
| 1 | Taza | 19.90 |
| 2 | Libro | 18.00 |

- Cada **fila** es un registro: un producto.
- Cada **columna** es un dato, con un **tipo** fijo.
- La **clave primaria** (`id`) distingue una fila de otra. Puede haber dos tazas que se llamen igual; no dos filas con el mismo `id`.

Se parece a lo que ya sabes: la tabla recuerda a la clase, la fila al objeto y la columna al campo.

## A dónde vas

Vas a guardar el mismo producto de dos maneras:

1. **PostgreSQL**: escribir SQL, poner reglas y resolver el reto de la tabla.
2. **MongoDB**: escribir documentos, decidir qué va junto y resolver el reto de los documentos.

Al terminar sabrás qué te exige y qué te permite cada una.
