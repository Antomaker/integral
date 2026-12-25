Alguien pide la taza. Lo primero, mirar si hay copia.

**No la hay.** Es un **fallo** (*miss*): vas a la base, contestas y dejas la copia para el siguiente.

{{paso 1}}

**La hay.** Es un **acierto** (*hit*): contestas con ella y la base ni se entera.

{{paso 2}}

En código es un `Map` delante de la base:

```java
public Producto leer(Long id) {
    Producto copia = copias.get(id);
    if (copia != null) {
        return copia;                       // acierto
    }
    Producto leido = catalogo.leer(id);     // fallo: a la base
    copias.put(id, leido);
    return leido;
}
```

`get` devuelve `null` cuando la clave no está. Es lo que se comprueba.

A esta forma se la llama **cache-aside**: tu código mira la copia, va a la base y rellena. La base no sabe que existe una caché.

## Quien la usa no se entera

`CatalogoConCache` implementa el mismo contrato que el catálogo de verdad y lo recibe por el constructor:

```java
public class CatalogoConCache implements Catalogo {
    private final Catalogo catalogo;
    …
```

El controlador pide un `Catalogo` y le da igual cuál. Es lo que ganaste con las interfaces: puedes ponerla y quitarla en el montaje.

## La cuenta que importa

Con el **90 %** de aciertos, la base recibe 1 de cada 10 lecturas. Con el **99 %**, 1 de cada 100. Pasar de 90 a 99 parece poco y divide su trabajo entre diez.

Y al revés: si solo acierta el 10 %, casi todos pagan el viaje a la base **más** el de mirar la caché. Mídelo antes de dar por buena una caché.

## Lo que cedes

Memoria, y la primera visita de cada producto, que tarda un poco más que antes. Y un `Map` que solo crece acaba con la memoria: las cachés de verdad tienen un tamaño máximo y tiran lo que menos se usa.
