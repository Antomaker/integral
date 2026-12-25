Tienes un servicio que confirma pedidos, todo o nada. Para usarlo hay que escribir Java. La web, el móvil o la tienda de un socio no pueden.

Ellos hablan **HTTP**, como viste en «El viaje hasta el producto». Hace falta alguien que traduzca:

```
POST /pedidos  { "clienteId": 1, … }   →   tienda.confirmar(…)
201 Created    { "id": 7 }             ←   7
```

Ese traductor es el **controlador**. Está en la puerta y hace solo tres cosas: entender lo que piden, llamar a quien sabe hacerlo y contar el resultado.

Publicar la puerta cambia las reglas. Por ella entrará **cualquiera**, con datos mal escritos o con mala intención. Y lo que prometas hoy habrá que cumplirlo mañana, porque otros programas dependerán de ello.

## A dónde vas

1. **El contenedor**: quién crea tus objetos y los conecta.
2. **El controlador**: de una ruta a un método.
3. **Lo que enseñas**: no es lo mismo que lo que guardas.
4. **Crear**: recibir datos y contestar bien.
5. **Reto**: los productos, publicados.
6. **Validar**: parar en la puerta lo que no vale.
7. **Errores**: decir qué ha pasado sin contar de más.
8. **Reto**: los pedidos, a prueba de clientes difíciles.
