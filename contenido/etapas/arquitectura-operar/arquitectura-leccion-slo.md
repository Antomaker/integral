«La tienda tiene que funcionar siempre.» No es posible, y perseguirlo sale carísimo. La pregunta útil es **cuánto puede fallar** sin que a nadie le importe.

| Objetivo | Al mes (30 días) puede fallar |
|---|---|
| 99 % | 7 horas y 12 minutos |
| 99,9 % | **43 minutos** |
| 99,99 % | 4 minutos |

Cada nueve cuesta bastante más que el anterior. Con 4 minutos al mes, ninguna persona llega a tiempo: todo tiene que arreglarse solo.

## Tres siglas

- **SLI**: lo que mides. «De cada 100 peticiones, cuántas salieron bien.»
- **SLO**: lo que te propones. «99,9 al mes.»
- **SLA**: lo que firmas, con dinero si no cumples. Siempre **más bajo** que el SLO, para enterarte tú primero.

## Fallar es un presupuesto

Los 43 minutos son para gastarlos: publicar, probar, equivocarse.

{{paso 3}}

- **Queda**: se puede arriesgar. Se publica.
- **Se ha acabado**: se para lo nuevo y se arregla lo que lo gastó.

Y deja de ser una pelea. No hay quien quiere ir rápido contra quien quiere ir seguro: hay un número, y los dos lo miran.

Si a final de mes **sobra siempre todo**, tampoco es buena señal. O vas demasiado despacio o pagas una seguridad que nadie te ha pedido.

## Qué se mide

Lo que nota el cliente. «La máquina está al 90 %» no lo nota nadie. «Pagar tarda ocho segundos», sí.

Y cuidado con la media. Nueve peticiones de 100 ms y una de 10 segundos dan una media de 1,1 s, que **no le ha pasado a nadie**. Se mira el **percentil 95**: el tiempo que no superan 95 de cada 100. Y no olvides a los otros cinco: con 10.000 visitas son 500 personas.

## Las cadenas restan

Si para pagar hacen falta dos servicios que fallan por separado, cada uno al 99,9 %, el pago queda en 99,8 %. Cada pieza imprescindible que añades baja el techo.

## Lo que cedes

Aceptas por escrito que habrá clientes a los que les falle. A cambio, sabes cuándo parar de invertir en que no falle.
