**¿Qué arregla un reinicio?** Que la tienda se haya colgado. No una base caída. Entonces, ¿qué tiene que mirar `viva`?
---
**`lista` contesta dos cosas**: quién falla y si se puede vender. El correo sale en la primera y no cambia la segunda.

Recorre todas, sin salirte en la primera que falle.
---
**Si `/salud/lista` contesta 500**, una pieza ha lanzado una excepción y nadie la ha recogido. Pon la pregunta en un método aparte, con `try` y `catch`.
---
**Casi el código.**

- `if (!responde(pieza)) { fallan.add(pieza.nombre()); … }`
- dentro, `if (pieza.imprescindible()) { lista = false; }`
- `catch (RuntimeException e) { return false; }`
- `return ResponseEntity.status(lista ? 200 : 503).body(new Informe(lista, fallan));`
