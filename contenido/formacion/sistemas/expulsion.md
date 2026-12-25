Una caché es pequeña a propósito. Cuando se llena y llega algo nuevo, alguien tiene que salir. La regla que decide quién se llama **política de expulsión**.

| Política | Sale… | Falla cuando… |
|---|---|---|
| FIFO | lo que entró antes | lo más pedido entró el primero |
| LRU | lo que lleva más tiempo sin usarse | un recorrido por todo el catálogo lo vacía |
| LFU | lo que menos veces se ha pedido | cambian los gustos |

## LRU, en Java

`LinkedHashMap` ya lleva el orden. El `true` del constructor le dice que ordene por **uso** y no por llegada:

```java
class Lru<K, V> extends LinkedHashMap<K, V> {
    private final int capacidad;

    Lru(int capacidad) {
        super(16, 0.75f, true);
        this.capacidad = capacidad;
    }

    @Override
    protected boolean removeEldestEntry(Map.Entry<K, V> masVieja) {
        return size() > capacidad;
    }
}
```

Con capacidad 2: guardas `taza` y `libro`, lees `taza` y guardas `silla`. Sale `libro`. No sirve tal cual con varios hilos: ahí usa una biblioteca como Caffeine.

## Cuando cambian los gustos

Simulamos 10.000 productos, sitio para 500 y unos pocos muy pedidos. A mitad, cambiamos cuáles son los populares:

| Política | Aciertos antes | Justo después | Un rato después |
|---|---|---|---|
| FIFO | 54 % | 54 % | 54 % |
| LRU | 59 % | 58 % | 59 % |
| LFU | 66 % | 3 % | 3 % |
| LFU que envejece | 66 % | 58 % | 66 % |

LFU era la mejor y se hundió. Los productos de ayer tienen miles de puntos; los de hoy entran con uno y son los primeros en salir. **Se quedó anclada en el pasado.**

El arreglo es olvidar: cada cierto tiempo, todos los contadores se dividen entre dos. Sobre esa idea se construye TinyLFU, la política de Caffeine, que además pregunta si lo nuevo merece entrar.

En Redis se elige con `maxmemory-policy`: `allkeys-lru`, `allkeys-lfu`… Si no la cambias es `noeviction`: al llenarse no expulsa nada y las escrituras dan error.

**Qué cedes:** cuanto más lista la política, más cosas apunta. LRU es un buen punto de partida; cámbiala cuando lo hayas medido.

**En la entrevista:** «Implementa una LRU». Ten las dos: esta, y la de un mapa con una lista doblemente enlazada, que lee y escribe en tiempo constante.

*El orden de los temas sigue el módulo [Scaling a Service](https://learnsystem.design/learn/scaling-a-service/) de sysdojo (en inglés), que tiene un laboratorio para cada uno. El texto, el código y las cifras son de aquí.*
