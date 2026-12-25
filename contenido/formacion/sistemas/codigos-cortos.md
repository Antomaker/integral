Un acortador guarda `aZ3kP9x → https://tienda.example/taza`. Es una tabla con dos columnas. Lo difícil: que dos direcciones no reciban **nunca** el mismo código.

Con cifras y letras, mayúsculas y minúsculas, hay 62 signos. Siete signos dan 62⁷ = 3,5 billones de códigos.

## Al azar

```java
static String alAzar(int largo) {
    var codigo = new StringBuilder();
    for (int i = 0; i < largo; i++) codigo.append(LETRAS.charAt(AZAR.nextInt(62)));
    return codigo.toString();
}
```

¿Cuándo sale el primer repetido? **Mucho antes de lo que parece.** Con 4 signos hay 14,8 millones de códigos; lo repetimos 101 veces, y la mitad ya había chocado con unos 4.700 enlaces. Es la paradoja del cumpleaños: cada código nuevo puede chocar con todos los anteriores.

Con 7 signos, el primer choque se espera hacia los 2,2 millones de enlaces. No es grave si lo detectas:

```sql
insert into enlaces (codigo, destino) values ('aZ3kP9x', 'https://tienda.example/taza')
on conflict (codigo) do nothing
returning codigo;
```

Si no devuelve fila, el código estaba cogido: genera otro y repite. Con mil millones guardados, solo le pasa a uno de cada 3.500. **No preguntes antes si existe**: entre la pregunta y el `insert` puede colarse otro.

## Con un contador

Pasas a base 62 un número que siempre sube: el 1.000.000 es `4C92`. No choca nunca. Para no pedir cada número a la base, cada servidor reserva mil de golpe:

```sql
create sequence bloques increment by 1000;
select nextval('bloques'); -- 1, luego 1001, luego 2001
```

## Cuál elijo

| | Al azar | Contador | *Hash* de la dirección |
|---|---|---|---|
| ¿Choca? | A veces; se reintenta | No | A veces, al recortarlo |
| ¿Se adivina el siguiente? | No | Sí | No |
| ¿Misma dirección, mismo código? | No | No | Sí |

Que se adivine importa: probando seguidos, alguien ve los enlaces de los demás. Y ningún código corto protege un documento privado: para eso están los permisos.

**Qué cedes:** al azar es simple y paga algún reintento. El contador no reintenta y revela cuántos enlaces tienes.

**En la entrevista:** «¿Y si dos servidores generan el mismo código a la vez?» «La clave única de la base rechaza al segundo, que genera otro».

*El orden sigue el módulo [Design Walkthroughs](https://learnsystem.design/learn/design-walkthroughs/) de sysdojo (en inglés), con un laboratorio para cada diseño. El texto, el código y las cifras son de aquí.*
