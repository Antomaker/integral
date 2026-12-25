El código que entregas es **tuyo**, lo hayas tecleado o no. «Lo hizo la IA» no sirve en una revisión, ni en una entrevista.

## El orden que ahorra tiempo

1. **Que se compruebe solo.** Compilar, pruebas y análisis, antes de que tú leas nada.
2. **Lee el `git diff` entero.** ¿Tocó algo que no pediste?
3. **Lee las pruebas primero.** Dicen qué cree el agente que pediste.
4. **Pregunta lo que no entiendas.** Si no puedes explicarlo, no lo subas.

## Fallos típicos

| Fallo | Cómo se ve |
|---|---|
| Cambió la prueba para que pasara | El `diff` toca el esperado y no el código |
| La prueba no comprueba nada | Rompe el código a propósito: debe fallar |
| Método o biblioteca que no existe | No compila, o el paquete no está en el registro |
| Se traga el error | Un `catch` vacío o que devuelve una lista vacía |
| Falta el permiso | Funciona con tu usuario; prueba con otro |
| Hizo de más | Clases «por si acaso» que nadie usa |

El tercero tiene su peligro: hay quien publica paquetes maliciosos con nombres que los modelos suelen inventar. Mira el paquete antes de instalarlo.

## Una segunda mirada

Pide la revisión en una **sesión nueva** o a un **subagente**: quien escribió el código tiende a defenderlo. Un subagente trabaja en su propio contexto y devuelve un resumen. Dale la especificación y pídele fallos concretos, con el caso que los provoca.

Aun así, puede inventar problemas o no ver los de verdad. Es una ayuda para tu revisión, no un sustituto.

**Qué cedes:** revisar lleva tiempo, a veces más que escribirlo. Si el cambio es demasiado grande para leerlo, estaba mal troceado.

**En la entrevista:** «¿Usas IA para programar?» Di que sí y cuenta tu proceso: encargo, pruebas, `diff` y algo que descartaste. Es lo que quieren oír.
