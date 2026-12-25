Un encargo parecido al tuyo, de principio a fin. Los vales de un aparcamiento.

> El vale es `matricula-hora.firma`, por ejemplo `1234BCD-1700.x8Kq`. `leer` devuelve la matrícula si la firma es buena y el vale no ha caducado. Si no, nada. `firmar(texto)` e `iguales(una, otra)` ya existen.

## Paso 1. ¿Qué devuelve?

Puede no haber matrícula. Eso es un `Optional`, como el que devolvía `findById`, pero esta vez lo haces tú:

- `Optional.of(valor)`: hay algo.
- `Optional.empty()`: no hay nada.

¿Por qué no una excepción? Porque un vale malo no es raro: en una puerta pasa todos los días.

## Paso 2. La forma, antes que nada

```java
public Optional<String> leer(String vale, int ahora) {
    String[] partes = vale.split("\\.");
    if (partes.length != 2) {
        return Optional.empty();
    }
```

Sin esto, `partes[1]` con un texto cualquiera lanza `ArrayIndexOutOfBoundsException`, y el cliente recibe un `500` en vez de un «no».

## Paso 3. La firma

Se firma **lo que ha llegado** y se compara con la firma que ha llegado:

```java
    if (!iguales(firmar(partes[0]), partes[1])) {
        return Optional.empty();
    }
```

## Paso 4. Ahora sí, los datos

```java
    String[] datos = partes[0].split("-");
    if (ahora >= Integer.parseInt(datos[1])) {
        return Optional.empty();
    }
    return Optional.of(datos[0]);
}
```

Aquí ya no hace falta comprobar que `datos[1]` es un número. Si la firma es buena, ese texto lo escribiste **tú**.

En tu reto, los datos son JSON. Se leen por su nombre:

```java
JsonNode datos = abrir(partes[1]);
long caduca = datos.path("exp").asLong();
String rol = datos.path("rol").asString();
```

## Paso 5. Los casos que lo rompen

- Cambiar la matrícula y dejar la firma.
- Dejar la firma vacía.
- Un vale firmado por **otro** aparcamiento.
- El segundo exacto en que caduca.
