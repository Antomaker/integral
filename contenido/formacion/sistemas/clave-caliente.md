El anillo reparte **claves**, no visitas. Si un producto sale en la tele, todas sus visitas van al servidor que lo tiene.

Lo medimos: diez servidores, cien puntos cada uno y una sola clave con el 20 % del tráfico. El más cargado recibe **2,8 veces** lo que le tocaría. Añadir servidores no lo arregla: la clave sigue siendo de uno.

## Qué se hace

| Solución | Cómo | Cuesta |
|---|---|---|
| Copia local | Cada aplicación la guarda en su memoria unos segundos | Un dato algo viejo |
| Repetirla | `producto:7#1` a `producto:7#5`, y se lee una al azar | Al cambiarla hay que cambiar las cinco |
| Tope por servidor | Si está lleno, pasa al siguiente del anillo | La clave acaba en dos sitios |

Empieza por la primera: suele bastar. Para saber qué clave es, `redis-cli --hotkeys` la busca; necesita una política LFU.

Si la clave se **escribe** mucho, las copias no ayudan. Un contador de visitas se parte en varios y se suman al leer.

## Repartir sin anillo

Hay otra forma, más corta de escribir. Para cada clave, cada servidor saca una puntuación y **gana la más alta**:

```text
dueño(clave) = el servidor con mayor hash(servidor + clave)
```

Se llama *rendezvous hashing*. Al añadir el once se movió el 9,1 %, y el más cargado llevó solo 1,02 veces lo justo, sin nodos virtuales. A cambio, hay que puntuar a **todos** en cada consulta. Con diez servidores no se nota; con miles, sí.

Google usa otra en su balanceador Maglev: calcula de antemano una tabla grande que dice de quién es cada hueco. Buscar es inmediato y el reparto, casi perfecto; cuando cambian los servidores se mueve alguna clave de más. Esa no la hemos ejecutado.

## Cuál elijo

- Pocos servidores: puntuación más alta.
- Muchos, o que entran y salen: anillo.
- Tu base de datos ya lo hace: usa lo suyo.

**Qué cedes:** cada copia de una clave caliente es un sitio más que puede quedarse viejo.

**En la entrevista:** «¿El *hashing* consistente evita que un servidor se sature?» «Reparte bien las claves, no el tráfico. Para una clave muy pedida hacen falta copias».
