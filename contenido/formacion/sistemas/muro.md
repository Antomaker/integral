Abres la aplicación y ves lo último de la gente que sigues. Parece un `select`. Con un millón de cuentas, la pregunta es **cuándo** se hace el trabajo.

- **Al publicar** (*push*): se apunta la publicación en la lista de cada seguidor. Leer es abrir tu lista.
- **Al leer** (*pull*): se buscan las publicaciones de todos los que sigues y se juntan.

## Las cuentas

Un millón de cuentas. Cada una publica una vez al día, abre su muro diez veces y sigue a 200 normales y a 10 famosas. Hay 20 famosas, con 500.000 seguidores cada una.

| | Escrituras al día | Listas leídas al día |
|---|---|---|
| Al publicar | 210 millones | 10 millones |
| Al leer | 1 millón | 2.100 millones |
| Mixto | 200 millones | 110 millones |

*Son cuentas con esos supuestos, no una medición.*

Se lee mucho más de lo que se publica, así que conviene trabajar al publicar. Hasta que publica una famosa: **medio millón de escrituras de golpe**. A 10.000 por segundo son 50 segundos, y mientras tanto las publicaciones de los demás esperan en la misma cola.

## El reparto mixto

1. Cuenta normal: al publicar, se apunta en las listas.
2. Cuenta famosa: solo se guarda en la suya.
3. Al abrir el muro se juntan tu lista y lo último de las pocas famosas que sigues. Esas listas las lee todo el mundo, así que están en caché.

¿Desde cuántos seguidores es famosa? No hay número mágico. Empieza con uno, por ejemplo 10.000, y muévelo según la cola de escrituras y el tiempo de lectura.

## Qué se guarda

En cada lista van **identificadores**, no textos: si alguien corrige su publicación, la cambias en un sitio. Solo los últimos, unos 800; casi nadie baja más. Y a quien lleva meses sin entrar no se le prepara: se calcula cuando vuelva.

## Qué se rompe

- Una publicación borrada sigue en miles de listas. Se comprueba al mostrarla.
- El proceso que reparte se cae a medias y empieza de nuevo. Apuntar dos veces lo mismo no debe duplicarlo: que la clave sea seguidor y publicación.

**Qué cedes:** el mixto son dos caminos que mantener. Con pocos miles de usuarios, un `select` con su índice basta. Dilo: saber cuándo **no** hace falta también puntúa.

**En la entrevista:** «Diseña el muro de Instagram». La respuesta que buscan es la mixta, y por qué las otras dos fallan.

*El orden sigue el módulo [Design Walkthroughs](https://learnsystem.design/learn/design-walkthroughs/) de sysdojo (en inglés), con un laboratorio para cada diseño. El texto, el código y las cifras son de aquí.*
