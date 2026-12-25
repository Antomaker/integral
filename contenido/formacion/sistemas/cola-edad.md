Tres colas tienen 10.000 mensajes. ¿Cuál va mal? Con ese número no se sabe:

| Cola | Salen por segundo | Tarda en vaciarse |
|---|---|---|
| Vistas de productos | 10.000 | 1 segundo |
| Correos | 100 | 100 segundos |
| Facturas | 2 | **83 minutos** |

Mira la **edad del más antiguo**: cuánto lleva esperando el primero de la fila. Se compara directamente con lo que prometiste. «El correo sale en cinco minutos» se vigila con una alarma a los cuatro, no con «más de 5.000 mensajes».

Dos casos que el número de mensajes no enseña:

- **Tres mensajes y dos horas de edad:** el consumidor está parado, y casi no llega nada. La cola parece vacía.
- **50.000 mensajes y dos segundos de edad:** todo va bien.

## ¿Cuándo se pone al día?

Hay 90.000 pendientes. Salen 100 por segundo y **siguen llegando 70**:

```text
90.000 / (100 - 70) = 3.000 segundos = 50 minutos
```

Un error habitual es dividir entre 100 y prometer 15 minutos. Si duplicas los consumidores, salen 200: 90.000 / 130 son menos de 12 minutos. Eso si la base de datos aguanta el doble.

## Trabajo que ya no sirve

Un código para entrar que caduca en cinco minutos lleva diez en la cola. Mandarlo gasta tiempo y confunde. Cada mensaje puede llevar **hasta cuándo sirve**, y quien lo recibe lo comprueba antes de trabajar.

Sin eso pasa algo peor: tras una caída, los consumidores se dedican una hora a trabajo muerto mientras lo nuevo envejece detrás.

Pero no todo caduca. Una factura de ayer se manda igual.

**Qué cedes:** medir la edad exige que cada mensaje lleve su hora, y relojes que más o menos coincidan.

*Las cifras son cuentas, no medidas.*

**En la entrevista:** «¿Qué alarma pones a una cola?» «La edad del mensaje más antiguo frente al plazo prometido. Y otra si nadie consume».
