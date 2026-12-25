Vas a publicar la API. La primera petición será «enséñame mis pedidos»:

```sql
select * from pedidos where cliente_id = 42;
```

¿Cómo los encuentra la base? La tabla no está ordenada por cliente. Así que hace lo único que puede: **leer todas las filas** y quedarse con las que cumplen.

{{paso 1}}

Con cien filas da igual. Con un millón, medido en este equipo: 41 milisegundos para encontrar 50 pedidos, tirando 999.950 filas leídas para nada. Y otros clientes haciendo lo mismo a la vez.

Lo peor es que **no da ningún error**. En tu máquina, con diez filas de prueba, siempre va bien. Se descubre cuando la tienda ya funciona.

## A dónde vas

1. **El índice**: una lista ordenada que dice dónde está cada cosa.
2. **`explain`**: preguntarle a la base qué camino va a seguir, en vez de adivinar.
3. **Índices de varias columnas**: por qué importa el orden.
4. **Lo que cuestan**: por qué no se indexa todo.
5. **Lo mismo en MongoDB**, que usa las mismas ideas con otras palabras.

Harás dos retos: uno en PostgreSQL y otro en MongoDB. El taller no mirará solo el resultado, que ya era correcto. Mirará **el camino**.
