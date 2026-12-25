Cada sesión empieza en blanco. Lo que el agente debe saber siempre de tu proyecto va en un archivo: `CLAUDE.md` en Claude Code, `AGENTS.md` en muchos otros. Claude Code también lee `AGENTS.md` si no hay `CLAUDE.md`.

```markdown
# Comandos
- Arrancar: ./mvnw spring-boot:run
- Una sola prueba: ./mvnw test -Dtest=PedidoServicioTest

# Convenciones
- Los errores de la API salen como ProblemDetail, desde ManejadorErrores
- src/antiguo/ sigue en uso, pero no copies su estilo

# Cuidado
- Las pruebas de integración necesitan Docker encendido
```

## Qué poner

La pregunta que lo decide: **¿lo encontraría leyendo el código?** Si es que sí, sobra. Sirve lo que no está escrito en ningún sitio: decisiones del equipo, trampas y órdenes exactas.

Se carga al empezar cada sesión y ocupa contexto en todas las tareas. La documentación recomienda menos de 200 líneas.

## Una regla no es una garantía

El modelo lee el archivo y **suele** cumplirlo. Si algo no puede fallar nunca, no lo dejes en una frase:

| | Quién decide | Para |
|---|---|---|
| `CLAUDE.md` | El modelo | Preferencias y contexto |
| *Skill* | El modelo, o tú con `/nombre` | Un procedimiento que se usa a veces |
| *Hook* o regla de permisos | El programa, siempre | «Nunca toques `src/gen/`» |
| Pruebas en CI | El servidor | Que nada roto llegue a `main` |

Una **skill** es una carpeta con un `SKILL.md`. De entrada el agente solo ve su nombre y su descripción; lee el resto cuando hace falta. Los comandos propios de antes ahora son skills.

**Qué cedes:** el archivo envejece. Una orden que ya no existe es peor que ninguna: revísalo como si fuera código, y nunca pongas claves dentro.

**En la entrevista:** «El agente ignora una regla de tu archivo. ¿Qué haces?» «Si es una preferencia, acorto el archivo. Si no admite excepciones, la paso a un *hook*, a un permiso o a CI».
