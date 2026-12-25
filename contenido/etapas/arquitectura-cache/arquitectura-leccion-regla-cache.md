Un encargo parecido al tuyo, de principio a fin. El tiempo que hace.

> Preguntar la temperatura a la estación meteorológica es lento. `TiempoConCache` la recuerda durante un rato. Si la estación se recalibra, se olvida esa ciudad. Varios hilos preguntan a la vez.

```java
interface Estacion {
    int temperatura(String ciudad);
    void recalibrar(String ciudad);
}
```

## Paso 1. Mismo contrato, y recibe lo que necesita

```java
public class TiempoConCache implements Estacion {
    private final Estacion estacion;
    private final Reloj reloj;
    private final long ttl;
    private final Map<String, Copia> copias = new HashMap<>();

    public TiempoConCache(Estacion estacion, Reloj reloj, long ttl) {
        this.estacion = estacion;
        this.reloj = reloj;
        this.ttl = ttl;
    }
```

Cuatro campos: tres llegan de fuera, y el mapa es suyo.

## Paso 2. Qué se guarda

El dato no basta. Hay que saber hasta cuándo vale:

```java
record Copia(int grados, long caducaEn) {}
```

## Paso 3. Leer

```java
    @Override
    public synchronized int temperatura(String ciudad) {
        long ahora = reloj.ahora();
        Copia copia = copias.get(ciudad);
        if (copia != null && ahora < copia.caducaEn()) {
            return copia.grados();
        }
        int grados = estacion.temperatura(ciudad);
        copias.put(ciudad, new Copia(grados, ahora + ttl));
        return grados;
    }
```

Con un TTL de 60, una copia guardada en el segundo 100 vale hasta el 159. En el 160 **ya no**: por eso es `<` y no `<=`.

`put` sobre una clave que ya estaba la sustituye. La copia caducada no hace falta borrarla antes.

## Paso 4. Cambiar

Primero la estación, después la copia. Y solo la de esa ciudad:

```java
    @Override
    public synchronized void recalibrar(String ciudad) {
        estacion.recalibrar(ciudad);
        copias.remove(ciudad);
    }
}
```

`copias.clear()` también daría el dato bueno… y mandaría a todas las demás ciudades a la estación a la vez.

## Paso 5. Los casos que lo rompen

- Preguntar dos veces seguidas: ¿una lectura o dos?
- Preguntar justo cuando caduca.
- Cambiar una ciudad y preguntar por **otra**: ¿sigue su copia?
- Veinte hilos preguntando por la misma ciudad a la vez.
