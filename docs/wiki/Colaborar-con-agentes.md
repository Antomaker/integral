# Colaborar con agentes de IA

**Español** · [English](Working-with-agents.md)

Este proyecto se ha desarrollado con ayuda de agentes de IA y admite aportaciones hechas con ellos. La regla de fondo: **el agente propone y una persona responde**. Quien abre el pull request entiende el cambio y puede explicarlo.

## Cómo se trabaja

```mermaid
flowchart LR
  tarea["Una persona<br/>define la tarea"] --> rama["El agente trabaja<br/>en su rama"]
  rama --> controles["Pasa los controles"]
  controles --> pr["Pull request"]
  pr --> actions["GitHub Actions"]
  actions --> revision["Una persona revisa<br/>y une"]
```

1. **Encarga una sola cosa**, con lo que debe cumplir para darla por terminada.
2. **Una rama por agente y por tarea.** Si trabajan dos a la vez, que no toquen los mismos archivos; `git worktree` da a cada uno su carpeta.
3. **Pide la prueba antes que el código.** Una prueba escrita después tiende a confirmar lo que ya hay.
4. **Lee el cambio entero** antes de abrir el pull request.

## Quién decide qué

| Acción | Agente solo | Con permiso | Solo una persona |
|---|:-:|:-:|:-:|
| Leer, probar y proponer cambios en su rama | ✓ | | |
| Añadir dependencias o cambiar ids | | ✓ | |
| Tocar el aislamiento del taller o las Actions | | ✓ | |
| Unir a `main` y publicar | | | ✓ |
| Manejar claves y cuentas | | | ✓ |

## Qué mirar al revisar

- **Pruebas debilitadas:** un límite más bajo, una prueba borrada o un archivo excluido.
- **Código de más:** capas, opciones o dependencias que nadie pidió.
- **Afirmaciones sin comprobar:** en una lección, el código se tiene que haber ejecutado.
- **Seguridad:** entradas sin validar, permisos nuevos o claves.

Los controles automáticos detectan mucho, pero no si el cambio era el que hacía falta.

## Dónde están las reglas

[AGENTS.md](https://github.com/Antomaker/integral/blob/main/AGENTS.md) es lo que lee el agente. Son instrucciones, no una barrera: lo que de verdad protege `main` son los controles y la revisión.
