Imagina un círculo. Pones en él cada servidor, en el sitio que diga su *hash*. Pones también cada clave. **Cada clave es del primer servidor que encuentra girando en el sentido del reloj.** Es el *hashing* consistente.

Si llega un servidor nuevo, cae en un punto y se queda solo con las claves que tiene justo detrás. Las demás ni se enteran.

```java
class Anillo {
    private static final int PUNTOS = 100;
    private final TreeMap<Integer, String> puntos = new TreeMap<>();

    void agregar(String nodo) {
        for (int i = 0; i < PUNTOS; i++) puntos.put(lugar(nodo + "#" + i), nodo);
    }

    String duenoDe(String clave) {
        var siguiente = puntos.ceilingEntry(lugar(clave));
        return (siguiente != null ? siguiente : puntos.firstEntry()).getValue();
    }
}
```

`TreeMap` guarda los puntos ordenados. `ceilingEntry` da el primero igual o mayor, y si no hay, se vuelve al principio: eso es lo que lo hace un círculo. `lugar` convierte un texto en un número con SHA-256; `hashCode` reparte mal los textos parecidos.

Con diez servidores y 100.000 claves, al añadir el once se movió en torno al 9 %, y **todas** fueron al nuevo.

## Por qué cien puntos por servidor

Con un solo punto cada uno, los huecos salen desiguales. Por eso cada servidor se pone muchas veces. Son los **nodos virtuales**:

| Puntos por servidor | El más cargado lleva | El menos |
|---|---|---|
| 1 | 1,75 veces lo justo | 0,39 |
| 10 | 1,57 | 0,62 |
| 100 | 1,17 | 0,89 |
| 1.000 | 1,06 | 0,95 |

Al multiplicar los puntos por 100, el desequilibrio baja más o menos a la décima parte. Tienen otra ventaja: si uno cae, lo suyo se reparte entre todos y no le cae entero al vecino. Y a una máquina el doble de grande le das el doble de puntos.

Cassandra reparte así sus datos.

**Qué cedes:** más puntos equilibran mejor, y ocupan memoria y tiempo al cambiar el anillo. Entre 100 y 200 es un comienzo razonable.

**En la entrevista:** «Explica el *hashing* consistente». Dibuja el círculo, añade un servidor, señala el trozo que se mueve y nombra los nodos virtuales antes de que te pregunten.
