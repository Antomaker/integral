Alguien prueba contraseñas en `POST /login`, una detrás de otra. La defensa: **pocos intentos por minuto**. Un encargo parecido, de principio a fin.

> Un torno de metro. Si una tarjeta da error **3 veces en 30 segundos**, el torno no la mira. Los errores de hace más de 30 segundos ya no cuentan. Si la tarjeta funciona, se olvidan sus errores. Lo que pase con una tarjeta no afecta a otra.

## Paso 1. ¿Qué hay que recordar?

No basta con un número. «3 en 30 segundos» pide saber **cuándo** fue cada uno. Para cada tarjeta, una lista de horas:

```java
private final Map<String, List<Long>> errores = new HashMap<>();
```

## Paso 2. Apuntar un error

La primera vez, esa tarjeta no tiene lista. `computeIfAbsent` la crea si falta y devuelve la que haya:

```java
public void error(String tarjeta) {
    errores.computeIfAbsent(tarjeta, t -> new ArrayList<>()).add(reloj.ahora());
}
```

## Paso 3. ¿Puede pasar?

Primero se tiran los viejos y después se cuentan los que quedan. `removeIf` quita de la lista los que cumplen una condición:

```java
public boolean puede(String tarjeta) {
    List<Long> horas = errores.get(tarjeta);
    if (horas == null) {
        return true;
    }
    long limite = reloj.ahora() - 30;
    horas.removeIf(hora -> hora <= limite);
    return horas.size() < 3;
}
```

Con un error en el segundo 100, en el 129 todavía cuenta, y en el 130 ya no.

## Paso 4. Si funciona, borrón

```java
public void acierto(String tarjeta) {
    errores.remove(tarjeta);
}
```

## Paso 5. ¿Por qué ventana y no contador?

Un contador que se pone a cero cada minuto en punto deja hacer tres intentos a las 10:00:59 y otros tres a las 10:01:00. Seis en dos segundos.

## Paso 6. ¿A quién se cuenta?

Aquí está la decisión de verdad:

| Se cuenta por | Para | Pero |
|---|---|---|
| **correo** | a quien prueba mil claves con Ana | cualquiera puede **dejar fuera a Ana** fallando adrede |
| **origen** (dirección IP) | a quien prueba desde un sitio | una oficina entera comparte dirección |
| **los dos juntos** | sin molestar a nadie más | quien ataca desde muchos sitios pasa |

No hay una buena. Por eso se combinan, y se pide un segundo factor, que es lo que de verdad acaba con el problema.

El código no lo sabe: recibe un texto, y eres tú quien decide qué texto le pasas.
