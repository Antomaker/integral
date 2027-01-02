Para publicar hace falta una contraseña. En el archivo no puede ir: lo lee cualquiera que lea el repositorio.

```yaml
on:
  push:
    branches: [main]
jobs:
  publicar:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - run: ./publicar.sh
        env:
          CLAVE: ${{ secrets.CLAVE_SERVIDOR }}
```

El valor se guarda en los ajustes del repositorio. GitHub lo cifra y no lo vuelve a enseñar: se puede cambiar, no leer.

## Dáselo solo a quien lo usa

Está en `env` **del paso**, no de todo el trabajo. Así, `npm ci` y el código de cientos de bibliotecas no lo tienen delante.

## Los asteriscos no son una caja fuerte

En el registro, GitHub cambia el valor por `***`. Busca el **texto exacto**. Si un programa lo parte, lo codifica o lo mete en un JSON, puede salir entero. No lo escribas nunca «para ver si llega».

## Los de fuera no lo reciben

En un repositorio público, cualquiera propone un cambio desde su copia (*fork*). Ese código se ejecuta en tu CI. Por eso GitHub **no le da** tus secretos: bastaría una prueba que los enviara a otro sitio.

Consecuencia: si tus pruebas necesitan un secreto, fallarán en esos pull request. Que las pruebas no lo necesiten.

## Mejor que no exista

Con **OIDC**, el trabajo pide al proveedor de nube un permiso que dura minutos. El proveedor comprueba de qué repositorio y de qué rama viene. No hay clave guardada que robar.

## Si se escapa

Borrar la línea no sirve: sigue en el historial. **Primero se anula la clave** y se crea otra; después se limpia.

**Qué cedes:** OIDC pide configurar la confianza en el proveedor. Para un proyecto pequeño, un secreto con pocos permisos y fecha de caducidad es razonable.
