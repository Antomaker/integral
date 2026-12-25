Un **conjunto** guarda elementos sin repetir.

```java
import java.util.HashSet;
import java.util.Set;

Set<String> vistos = new HashSet<>();
vistos.add("Taza");
vistos.add("Taza");    // no hace nada: ya estaba
vistos.size();         // 1
```

Sirve para preguntar «¿está o no está?», sin cantidades ni orden.

## ¿Qué significa «ya estaba»?

El conjunto pregunta con `equals`. Dos textos iguales son iguales. Pero en una clase tuya, si no dices nada, dos objetos solo son iguales si son **el mismo**:

```java
class Etiqueta {
    final String texto;
    Etiqueta(String texto) { this.texto = texto; }
}

new Etiqueta("oferta").equals(new Etiqueta("oferta"));   // false
```

Un `record` ya trae `equals` y `hashCode`, que comparan los datos. Si escribes una clase normal y la quieres usar como clave de un mapa o dentro de un conjunto, tienes que escribir **los dos**.

Con `String` como clave, que es lo que usarás en el pedido, no tienes que hacer nada.

## Elegir colección

| Necesitas | Usa |
|---|---|
| Orden o repetidos | `List` |
| Un valor para cada clave | `Map` |
| Saber si está, sin repetir | `Set` |

## Lo que cedes

Un conjunto olvida cuántas veces añadiste algo. Si esa cuenta importa, es un mapa.
