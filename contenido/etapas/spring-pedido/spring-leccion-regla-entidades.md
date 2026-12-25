Un encargo parecido al del reto, con otro dominio: las recetas de una cafetería.

> Una **receta** es de un **autor** y usa varios **ingredientes**, cada uno con sus gramos. Al guardar la receta se guardan sus usos. Cada uso recuerda el coste por gramo de ese día. La receta calcula su coste total. No se admiten gramos menores que 1.

`Autor` e `Ingrediente` ya son entidades. Faltan dos.

## Paso 1. ¿Qué clases y hacia dónde apuntan?

- `Receta` → un `Autor`: **`@ManyToOne`**.
- `Receta` → muchos `Uso`: **`@OneToMany`**.
- `Uso` → su `Receta` y su `Ingrediente`: dos **`@ManyToOne`**.

Regla práctica: donde esté la columna con el número, ahí va `@ManyToOne`.

## Paso 2. La clase que tiene las dos columnas

```java
@Entity
@Table(name = "usos")
class Uso {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "receta_id")
    private Receta receta;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ingrediente_id")
    private Ingrediente ingrediente;

    @Column(nullable = false)
    private int gramos;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal coste;

    protected Uso() {
    }

    Uso(Receta receta, Ingrediente ingrediente, int gramos) {
        if (gramos < 1) {
            throw new IllegalArgumentException("Hace falta al menos un gramo");
        }
        this.receta = receta;
        this.ingrediente = ingrediente;
        this.gramos = gramos;
        this.coste = ingrediente.coste();
    }

    BigDecimal subtotal() {
        return coste.multiply(BigDecimal.valueOf(gramos));
    }
}
```

`BigDecimal` no usa `*`: se multiplica con `multiply`, y el número entero se convierte con `BigDecimal.valueOf`.

Fíjate en que el constructor no es `public`: solo `Receta`, en el mismo paquete, crea usos.

## Paso 3. La clase que los reúne

```java
@OneToMany(mappedBy = "receta", cascade = CascadeType.ALL)
private List<Uso> usos = new ArrayList<>();

public void agregar(Ingrediente ingrediente, int gramos) {
    usos.add(new Uso(this, ingrediente, gramos));
}
```

`mappedBy` lleva el nombre del **campo** de `Uso`, no el de la columna.

## Paso 4. Sumar

```java
public BigDecimal total() {
    BigDecimal total = BigDecimal.ZERO;
    for (Uso uso : usos) {
        total = total.add(uso.subtotal());
    }
    return total;
}
```

`add` **no cambia** `total`: devuelve otro número. Si escribes solo `total.add(…)`, el resultado siempre es cero.

## Paso 5. Los olvidos de siempre

Constructor vacío y `protected` en las **dos** clases, y `@Entity` también en las dos.
