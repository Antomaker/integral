Un **chat** contesta. Un **agente** actúa: lee tus archivos, los cambia, ejecuta las pruebas, mira qué falló y sigue. Es un modelo dentro de un bucle, con herramientas.

```text
leer → decidir → usar una herramienta → ver el resultado → repetir
```

Claude Code, Codex, Copilot, Cursor y OpenCode funcionan así. Los ejemplos de aquí son de Claude Code; la idea sirve en todos.

## Primero el plan

En una tarea que toca varios archivos, pide un plan antes. En Claude Code, `Shift+Tab` cambia de modo hasta **plan**: lee y propone, sin tocar el código. Corregir una frase del plan es más barato que deshacer diez archivos.

Para un arreglo pequeño y claro, el plan sobra.

## Cuánto le dejas hacer

| Modo | Sin preguntar |
|---|---|
| Manual (`default`) | Leer |
| `acceptEdits` | Leer, editar y órdenes simples de archivos |
| `plan` | Leer y proponer |
| `auto` | Casi todo; otro modelo revisa cada acción |
| `bypassPermissions` | Casi todo sin revisión: solo en un contenedor aislado |

Mira en qué modo estás al empezar: las versiones recientes suelen arrancar en `auto`.

## Cuando se tuerce

1. `Esc` para interrumpirlo. No esperes a que se arregle solo.
2. `git status` y `git diff` para ver qué cambió.
3. `/rewind` vuelve a un punto anterior. **No deshace todo**: un archivo que solo cambió una orden de terminal se queda como está.
4. Empieza de nuevo con lo que faltaba en el encargo.

Haz un commit **antes** de soltarlo. Cuidado con `git checkout .`, que muchas chuletas recomiendan: borra también tus cambios sin guardar, y no se recuperan.

**Qué cedes:** cuanta más libertad, menos interrupciones y más daño posible. Decide según lo fácil que sea deshacerlo.

**En la entrevista:** «¿Qué diferencia hay entre un chat y un agente?» «El agente usa herramientas en un bucle y ve el resultado de lo que hace».
