Vamos a convertir en entidad una clase que ya funciona. En el reto harás lo mismo con `Producto`.

## El punto de partida

```java
public class Tarifa {
    private final String zona;
    private final BigDecimal peso;

    public Tarifa(String zona, BigDecimal peso) {
        if (zona == null || zona.isBlank()) {
            throw new IllegalArgumentException("La tarifa necesita una zona");
        }
        if (peso.signum() <= 0) {
            throw new IllegalArgumentException("El peso tiene que ser mayor que cero");
        }
        this.zona = zona;
        this.peso = peso;
    }
}
```

Y su tabla, la que escribiste en la etapa anterior: `tarifas`, con `id`, `zona` y `peso numeric(5, 1)`.

## Paso 1. ¿Dónde se guarda?

Encima de la clase: `@Entity` y `@Table(name = "tarifas")`. Arriba del todo, `import jakarta.persistence.*;`.

## Paso 2. ¿Quién es cada fila?

Un campo nuevo que la clase no tenía:

```java
@Id
@GeneratedValue(strategy = GenerationType.IDENTITY)
private Long id;
```

El constructor **no** lo recibe: lo pone la base.

## Paso 3. ¿Qué exige cada columna?

Se copia de la tabla, regla por regla:

```java
@Column(nullable = false)
private String zona;

@Column(nullable = false, precision = 5, scale = 1)
private BigDecimal peso;
```

`final` ha desaparecido. Si lo dejas, el paso siguiente no compila.

## Paso 4. La puerta de Hibernate

```java
protected Tarifa() {
}
```

Vacío. El constructor que valida se queda como estaba.

## Paso 5. ¿Qué puede cambiar?

El peso, sí. La zona, no: no se escribe ningún método para ella. La regla del peso se **muda** al método y el constructor lo llama:

```java
public Tarifa(String zona, BigDecimal peso) {
    if (zona == null || zona.isBlank()) {
        throw new IllegalArgumentException("La tarifa necesita una zona");
    }
    this.zona = zona;
    cambiarPeso(peso);
}

public void cambiarPeso(BigDecimal nuevo) {
    if (nuevo.signum() <= 0) {
        throw new IllegalArgumentException("El peso tiene que ser mayor que cero");
    }
    this.peso = nuevo;
}
```

## Paso 6. Compruébalo: guarda y **vuelve a leer**

Guardar no basta. Los olvidos del constructor vacío solo aparecen al leer.
