**Un número no basta.** Para saber qué fallos siguen contando, hace falta la hora de cada uno. ¿Qué estructura guarda varias horas para cada persona?
---
**`puede` hace dos cosas en orden**: tirar los fallos viejos y contar los que quedan. Y quien nunca ha fallado no está en el mapa.
---
**Si un fallo caduca un segundo tarde o pronto**, mira la comparación con un ejemplo: fallo en el 100, ventana de 60. En el 159 cuenta. En el 160, no.
---
**Casi el código.**

- `private final Map<String, List<Long>> fallos = new HashMap<>();`
- `fallos.computeIfAbsent(quien, q -> new ArrayList<>()).add(reloj.ahora());`
- `horas.removeIf(hora -> hora <= reloj.ahora() - ventana);`
- `return horas.size() < maximo;`
