¿Cuáles fueron los 7 días seguidos con más ventas? Sumar cada semana desde cero repite casi todo el trabajo: entre una semana y la siguiente solo cambian **dos días**.

```java
static int mejorTramo(int[] ventas, int dias) {
    int suma = 0;
    for (int i = 0; i < dias; i++) suma += ventas[i];
    int mejor = suma;
    for (int i = dias; i < ventas.length; i++) {
        suma += ventas[i] - ventas[i - dias];   // entra uno, sale otro
        mejor = Math.max(mejor, suma);
    }
    return mejor;
}
```

Sirve cuando hay al menos `dias` datos. Coste `O(n)`, sin importar si son 7 días o 300.

## Una ventana que se estira y se encoge

El trozo más largo de un texto **sin letras repetidas**. En `abcabcbb` es `abc`: 3.

```java
static int sinRepetir(String texto) {
    Map<Character, Integer> ultima = new HashMap<>();
    int inicio = 0, mejor = 0;
    for (int fin = 0; fin < texto.length(); fin++) {
        Integer antes = ultima.put(texto.charAt(fin), fin);
        if (antes != null && antes >= inicio) inicio = antes + 1;
        mejor = Math.max(mejor, fin - inicio + 1);
    }
    return mejor;
}
```

`put` devuelve dónde estaba esa letra la vez anterior. Si cae dentro de la ventana, el inicio salta detrás.

**La trampa:** sin `antes >= inicio`, con `abba` el inicio **retrocede** y da 3 en vez de 2.

**Cuándo pensar en esto:** «el tramo seguido más largo, más corto o con más…».

**Qué cedes:** pide que sean seguidos. Y si buscas una suma concreta y hay negativos, estirar ya no siempre suma: ahí no sirve.
