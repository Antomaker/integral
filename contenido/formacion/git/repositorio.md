Git guarda **fotos** de tu proyecto. Cada foto es un **commit**: todos los archivos que Git sigue, tal como estaban, más quién lo hizo, cuándo, por qué y cuál era el commit anterior.

```bash
git config --global user.name "Ana"
git config --global user.email "ana@tienda.test"
git init tienda      # crea tienda/.git: ahí vive todo el historial
```

El nombre y el correo se copian en cada commit nuevo. No crean ninguna cuenta.

## El hash

Cada commit tiene un nombre que Git calcula a partir de su contenido: `5bd3dd7` (la forma corta de un número de 40 cifras). Como incluye el hash del commit anterior, cambiar uno antiguo cambia todos los que vienen detrás. Por eso la historia que ya compartiste no se toca.

## Distribuido

Tu carpeta `.git` tiene el historial **entero**. Puedes hacer commits, ver el historial y cambiar de rama sin red. Un servidor como GitHub es otra copia más, la que el equipo acuerda usar como punto de encuentro.

Si borras `.git`, tus archivos siguen ahí, pero el historial desaparece.

## Un buen commit

Un cambio con un propósito, que deja el código funcionando. «Añade el precio al producto», no «lo de hoy».

**Qué cedes:** el historial es tan útil como cuidadosos sean tus commits. Guardar a menudo y en trozos pequeños cuesta disciplina; a cambio, cada paso se entiende y se puede deshacer solo.
