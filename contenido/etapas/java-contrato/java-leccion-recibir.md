Tienes el contrato, pero mira esta caja:

```java
class Caja {
    private final Descuento descuento = new Cupon(new BigDecimal("5"));
}
```

Usa la interfaz y no ha servido de nada. El `new` de dentro la ata a `Cupon`: para cambiar de descuento hay que abrir la clase otra vez.

## Que te lo den hecho

```java
class Caja {
    private final Descuento descuento;

    Caja(Descuento descuento) {
        this.descuento = descuento;
    }
}
```

Ahora la caja **recibe** la pieza. Quien la construye decide cuál:

```java
new Caja(new Cupon(new BigDecimal("5")));
new Caja(new Porcentaje(10));
```

Se llama **inyección de dependencias**. Un nombre grande para una idea pequeña: no crees lo que necesitas, pídelo en el constructor.

{{paso 3}}

## Probar sin la pieza de verdad

La tienda guarda los productos en PostgreSQL. Si una clase pide un contrato en vez de la base, en las pruebas le das otra cosa que cumpla lo mismo:

```java
interface Catalogo {
    BigDecimal precioDe(String producto);
}

class CatalogoDePrueba implements Catalogo {
    @Override
    public BigDecimal precioDe(String producto) {
        return new BigDecimal("10");
    }
}
```

La prueba tarda milisegundos y no necesita ningún servidor encendido.

## Lo que cedes

Alguien tiene que construir las piezas y repartirlas. En un programa pequeño es tu `main`. En uno grande, ese reparto a mano se vuelve pesado: justo de eso se encarga Spring.

Y no todo merece un contrato. Una interfaz con una sola clase detrás, que nunca tendrá otra, es un archivo de más.
