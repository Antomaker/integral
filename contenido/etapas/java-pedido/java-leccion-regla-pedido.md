Otro encargo completo, con los mismos ingredientes que el tuyo.

## El encargo

> `Gastos` apunta lo que debe cada persona en un viaje. `apuntar(persona, euros)` suma si esa persona ya debía algo; los euros son 1 como mínimo. `deudas()` las enseña sin que se puedan cambiar. `cobrar(monederos)` resta a cada uno lo suyo; si a alguien no le alcanza, lanza `SaldoInsuficiente` con su nombre y **no cobra a nadie**.

## Paso 1. ¿Qué tengo que recordar?

Cuánto debe **cada** persona: una cantidad por nombre. Es un mapa.

```java
public class Gastos {
    private final Map<String, Integer> deudas = new HashMap<>();
}
```

No hace falta constructor: unos gastos nacen vacíos.

## Paso 2. «Suma si ya debía»

`put` pisaría lo anterior. Es `merge`. Y la regla de los euros va delante:

```java
public void apuntar(String persona, int euros) {
    if (euros < 1) {
        throw new IllegalArgumentException("Apunta al menos un euro");
    }
    deudas.merge(persona, euros, Integer::sum);
}
```

## Paso 3. «Sin que se puedan cambiar»

```java
public Map<String, Integer> deudas() {
    return Map.copyOf(deudas);
}
```

## Paso 4. «Si a alguien no le alcanza… no cobra a nadie»

Cuando leas «si falla uno, ninguno», son **dos recorridos**. Primero, solo mirar:

```java
public void cobrar(Map<String, Integer> monederos) {
    for (Map.Entry<String, Integer> deuda : deudas.entrySet()) {
        int tiene = monederos.getOrDefault(deuda.getKey(), 0);
        if (tiene < deuda.getValue()) {
            throw new SaldoInsuficiente(deuda.getKey());
        }
    }
```

`getOrDefault(…, 0)` resuelve de paso otro caso: quien no tiene monedero tiene cero.

Después, solo cambiar:

```java
    for (Map.Entry<String, Integer> deuda : deudas.entrySet()) {
        monederos.merge(deuda.getKey(), -deuda.getValue(), Integer::sum);
    }
}
```

Restar es sumar un negativo: `merge` vuelve a servir.

## Paso 5. Los casos que lo rompen

Ana debe 5 y tiene 9; Luis debe 8 y tiene 3.

- ¿Salta la excepción y dice «Luis»?
- ¿Ana **sigue teniendo 9**?
- Y al revés: ¿funciona también si a quien no le alcanza es Ana?

Un caso con dos personas descubre el fallo que uno con una sola esconde. Haz lo mismo con dos productos.
