HTTP no tiene memoria. Ana pone su contraseña, entra, y un segundo después pide sus pedidos. Para tu servidor, esa segunda petición es de **un desconocido**.

Pedirle la contraseña cada vez sería guardarla en el navegador y mandarla sin parar. Lo que se hace es lo mismo que en un concierto: enseñas la entrada **una vez** y te ponen una pulsera. Después, basta con la pulsera.

En esta etapa harás la pulsera y al portero que la mira.

## A dónde vas

1. **El filtro**: un control antes de todos los controladores.
2. **El token**: la pulsera, y lo que lleva escrito.
3. **La firma**: por qué no se puede falsificar.
4. **Reto**: leer un token sin dejarse engañar.
5. **401 y 403**: reglas por ruta.
6. **Caducar**: qué pasa si la roban.
7. **Spring Security**: lo mismo, hecho por quien sabe.
8. **Reto**: el portero de la tienda.

## Antes de empezar

En un proyecto de verdad **no escribas tu propia seguridad**: usa Spring Security. Aquí la construyes pequeña para entender qué hace por ti, y para saber leer su configuración, que es donde se cometen los errores.
