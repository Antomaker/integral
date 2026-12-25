## Guardar

En Spring basta una interfaz, sin escribir su implementación:

```java
public interface Cupones extends JpaRepository<Cupon, Long> {}
```

Entre `< >` van la entidad y el tipo de su `@Id`. Con eso ya tienes:

```java
cupones.save(new Cupon(10));     // insert
cupones.findById(7L);            // select … where id = 7
cupones.findAll();               // select de todos
cupones.deleteById(7L);          // delete
```

{{paso 2}}

## Leer no pasa por tu constructor

{{paso 3}}

Por eso una entidad necesita un constructor **sin parámetros**. ¿Recuerdas que Java lo regala, pero deja de hacerlo en cuanto escribes uno tuyo? Aquí hay que volver a ponerlo a mano:

```java
protected Cupon() {}             // para Hibernate

public Cupon(int porcentaje) {   // para el resto de la tienda
    …
}
```

`protected` deja entrar a Hibernate y a las clases del mismo paquete. Desde el resto de la tienda, `new Cupon()` no compila.

Si lo olvidas, el error llega tarde: el programa arranca y guarda, y **falla la primera vez que lee**.

## Adiós a `final`

Hibernate crea el objeto vacío y rellena los campos **después**. Un campo `final` solo se puede asignar dentro del constructor, así que los dos no encajan: con el constructor vacío, tu clase ni siquiera compila. Por lo mismo, una entidad no puede ser un `record`.

## Lo que cedes

**Tu constructor deja de ser la única puerta.** Si alguien inserta un precio de −5 con SQL, Hibernate te entrega un producto de −5 sin quejarse. El `check` de la tabla sigue haciendo falta.
