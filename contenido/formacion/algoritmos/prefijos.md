Escribes `ca` y salen `casa`, `caja` y `cama`. Un `HashMap` no sabe hacerlo sin repasar todas sus claves: busca palabras enteras, no comienzos.

Un *trie* guarda **una letra por nivel**. Las palabras que empiezan igual comparten el camino.

```java
static class Trie {
    final Map<Character, Trie> hijos = new TreeMap<>();
    boolean fin;

    void guardar(String palabra) {
        Trie n = this;
        for (char c : palabra.toCharArray())
            n = n.hijos.computeIfAbsent(c, k -> new Trie());
        n.fin = true;
    }

    List<String> empiezanPor(String prefijo) {
        Trie n = this;
        for (char c : prefijo.toCharArray()) {
            n = n.hijos.get(c);
            if (n == null) return List.of();
        }
        List<String> salida = new ArrayList<>();
        n.recoger(prefijo, salida);
        return salida;
    }

    void recoger(String hasta, List<String> salida) {
        if (fin) salida.add(hasta);
        hijos.forEach((c, hijo) -> hijo.recoger(hasta + c, salida));
    }
}
```

`fin` distingue una palabra de un trozo: con `casa` guardada, `cas` existe como camino y no es una palabra.

Llegar al prefijo cuesta **tantos pasos como letras tenga**, haya cien palabras o un millón. Después hay que recoger las que cuelgan de ahí.

`TreeMap` en los hijos hace que salgan en orden alfabético.

**Cuándo pensar en esto:** autocompletar, o comprobar muchos comienzos.

**Qué cedes:** mucha memoria: un mapa por nodo. Si la lista no cambia, ordenarla y buscar el prefijo con búsqueda binaria también funciona y ocupa menos. En una web real, esto suele hacerlo la base de datos o el buscador.
