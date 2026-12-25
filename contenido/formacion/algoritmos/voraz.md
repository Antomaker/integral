En cada paso, coge **lo que mejor pinta ahora** y no vuelvas atrás. Es rápido y corto. Y a veces está mal.

## Cuando acierta

Una sala y varias reuniones. ¿Cuántas caben como mucho? Coge siempre la que **antes termina**.

```java
record Reunion(int inicio, int fin) {}

static int caben(List<Reunion> reuniones) {
    int total = 0, libreDesde = Integer.MIN_VALUE;
    for (Reunion r : reuniones.stream().sorted(Comparator.comparingInt(Reunion::fin)).toList())
        if (r.inicio() >= libreDesde) {
            total++;
            libreDesde = r.fin();
        }
    return total;
}
```

La que antes termina deja más tiempo libre: cambiar otra por ella nunca empeora. Ese razonamiento es lo que te pedirán.

Coger la que antes **empieza** falla: una de 9 a 18 bloquea el día. Y la **más corta** también: 9-12, 11-13 y 12-15; la de 11-13 tapa a las otras dos.

## Cuando falla

Dar 6 con el menor número de monedas, si las hay de 1, 3 y 4:

```java
static int monedasVoraz(int[] deMayorAMenor, int cantidad) {
    int usadas = 0;
    for (int m : deMayorAMenor) {
        usadas += cantidad / m;
        cantidad %= m;
    }
    return usadas;
}
```

Da **3**: 4 + 1 + 1. Lo mejor son **2**: 3 + 3. Con monedas de 1, 2, 5 y 10 acierta siempre. El código es el mismo; lo que cambia son los datos.

**Cómo comprobarlo:** intenta romperlo con un ejemplo pequeño. Aquí lo comparamos con probar todas las combinaciones en miles de casos al azar.

**Cuándo pensar en esto:** horarios, intervalos y «el mínimo o el máximo de…» tras ordenar.

**Qué cedes:** la garantía. Si no puedes explicar por qué la elección no empeora nada, no te fíes.
