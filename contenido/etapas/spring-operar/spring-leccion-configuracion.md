El programa que has probado tiene que ser **el mismo** que se publica. Si lo vuelves a construir con otros datos dentro, ya no es el que probaste.

¿Y la dirección de la base, que es otra? Va **fuera**.

{{paso 2}}

En el proyecto, los valores de tu equipo:

```properties
# application.properties
spring.datasource.url=jdbc:postgresql://localhost:5432/tienda
tienda.envio-gratis-desde=50
```

Al arrancar de verdad, una **variable de entorno** con el mismo nombre, en mayúsculas y con `_`, gana al archivo:

| En el archivo | Fuera |
|---|---|
| `spring.datasource.url` | `SPRING_DATASOURCE_URL` |
| `tienda.saludo` | `TIENDA_SALUDO` |
| `tienda.envio-gratis-desde` | `TIENDA_ENVIOGRATISDESDE` |

Los puntos pasan a `_`. Los guiones **se quitan**: es el despiste habitual.

## Qué va fuera y qué no

- **Fuera**: lo que cambia de un sitio a otro. Direcciones, contraseñas, cuántas conexiones.
- **Dentro**: lo que es igual en todos. Las rutas, las reglas.

Si una regla de negocio cambia según el sitio, en pruebas no estás probando la tienda: estás probando otra.

## Que falle al arrancar

Si falta la contraseña de la base, la aplicación debe negarse a arrancar y decir **qué** falta. Lo peor es arrancar con un valor inventado y fallar el sábado, con el primer pedido.

Y lo que ya sabes: las contraseñas no van en el archivo, porque el archivo va a git.

## Lo que cedes

Lo que está fuera no se ve al leer el código, y nadie lo revisa. «¿Con qué valor está corriendo?» pasa a ser una pregunta. Apunta en el proyecto la lista de variables, con su significado y sin sus valores.
