Tienes diez servidores iguales. El **balanceador** recibe cada petición y decide a cuál va. Hay cuatro formas habituales:

| Forma | Qué hace | Qué necesita saber |
|---|---|---|
| Azar | Uno cualquiera | Nada |
| Por turnos (*round robin*) | El siguiente de la lista | Por dónde iba |
| Menos conexiones | El que menos tiene pendiente | Lo pendiente de todos |
| Dos al azar | Mira dos y elige el menos cargado | Lo pendiente de dos |

## La carrera

Las cuatro reciben **las mismas** 400.000 peticiones, de 10 ms de media. El **p99** es el tiempo que solo supera una de cada cien:

| | p99 al 40 % de carga | p99 al 85 % |
|---|---|---|
| Azar | 77 ms | 294 ms |
| Por turnos | 54 ms | 177 ms |
| Dos al azar | 53 ms | 89 ms |
| Menos conexiones | 46 ms | 66 ms |

Con poca carga se parecen. **Una prueba con la web tranquila no te dirá que el balanceador es malo.** Lo verás el día del pico.

Mira «dos al azar»: con una sola comparación se queda cerca del mejor. Por eso se usa mucho cuando hay varios balanceadores y ninguno sabe todo.

## Un servidor lento

Uno de los diez va a mitad de velocidad. Con turnos recibe lo mismo que los demás, no da abasto y su cola crece sin fin: en la simulación, su p99 pasó de tres minutos. Con menos conexiones, el p99 se quedó en 67 ms: como acumula pendientes, le llegan menos.

En nginx es una línea:

```nginx
upstream tienda {
    least_conn;
    server app1:8080;
    server app2:8080;
}
```

Sin ella, nginx va por turnos.

## Que pueda ir a cualquiera

Todo esto exige que cualquier servidor pueda atender cualquier petición. Si la sesión vive en la memoria de uno, ese usuario queda atado a él. Guárdala fuera.

**Qué cedes:** menos conexiones reparte mejor y obliga a llevar la cuenta. Con un servidor que falla deprisa tiene una trampa: siempre parece libre y se lleva más tráfico. Por eso necesita comprobaciones de salud.

**En la entrevista:** «¿*Round robin* o *least connections*?» «Turnos si las peticiones duran parecido y los servidores son iguales. Si no, menos conexiones».
