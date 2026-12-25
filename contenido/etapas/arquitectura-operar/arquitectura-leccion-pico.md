Tu tienda atiende **300** peticiones por segundo. Un día normal llegan 100. En las rebajas, **1.000**.

¿Qué pasa con las 700 que sobran? Si nadie lo ha pensado, **esperan**. Cada segundo, 700 más:

| A los | Esperando |
|---|---|
| 10 segundos | 7.000 |
| 1 minuto | 42.000 |
| 3 minutos | **126.000** |

{{paso 1}}

Cada una ocupa memoria y una conexión. Al rato no queda ninguna de las dos, y entonces la tienda **no atiende a 300: atiende a cero**. Cae para todos, también para los que ya estaban pagando.

## Y lo empeoran las de siempre

Quien espera, recarga. Su primera petición sigue en la fila y acaba de añadir otra. El código que reintenta hace lo mismo, más deprisa. Lo que entra ya no son 1.000.

## No llega al 100 % y ahí se queda

Una fila aparece **antes** de llenarse. Si los clientes llegan a su aire, a veces coinciden, y cuanto más justo vas, más se nota. Al 50 % apenas hay espera. Cerca del 100 %, un suspiro de más la dispara.

Por eso una máquina al 70 % no está «desaprovechada al 30 %». Ese hueco es lo que evita la fila.

## Saberlo antes

No lo adivines. Se mandan peticiones de mentira a una copia de la tienda, cada vez más, y se apunta dónde empieza a tardar. Se llama **prueba de carga**. Y se hace contra una copia: contra la tienda de verdad, se llama ataque.

## Lo que cedes

Tener máquinas para el pico todo el año es pagar diez para usar una. Tener las justas es caer en rebajas. Todo lo que viene es para no estar en ninguno de los dos extremos.
