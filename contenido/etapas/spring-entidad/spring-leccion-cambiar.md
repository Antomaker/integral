Una entidad puede cambiar. Pero si cambia, **que cambie por un método tuyo** y con las mismas reglas:

```java
public void cambiarPorcentaje(int nuevo) {
    if (nuevo < 1 || nuevo > 100) {
        throw new IllegalArgumentException("El porcentaje va de 1 a 100");
    }
    this.porcentaje = nuevo;
}
```

Es un *setter* que vigila y que se llama como lo que hace. El constructor puede usarlo, y así la regla se escribe **una sola vez**:

```java
public Cupon(int porcentaje) {
    cambiarPorcentaje(porcentaje);
}
```

## Cambiar sin guardar

```java
@Transactional
public void rebajar(Long id) {
    Cupon cupon = cupones.findById(id).orElseThrow();
    cupon.cambiarPorcentaje(5);   // no hace falta save
}
```

- `@Transactional` agrupa todo el método: o se guarda entero, o nada.
- `findById` puede no encontrar nada. `orElseThrow()` entrega el cupón o lanza una excepción.

{{paso 4}}

Fuera de la transacción no hay nadie mirando: el objeto cambia y la fila no. El capítulo 2 trata las transacciones a fondo.

## Lo que cedes

| Ganas | Cedes |
|---|---|
| No escribes el SQL repetido | Se ejecuta SQL que no ves. Actívalo con `spring.jpa.show-sql=true` mientras aprendes |
| Trabajas con objetos | Tu clase ya no puede ser un `record` ni tener campos `final` |
| Los cambios se guardan solos | También los que no querías guardar |
