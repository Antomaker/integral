Muchas herramientas de servidor no tienen ventana. Con diez órdenes te mueves.

```bash
pwd                 # dónde estoy
ls                  # qué hay aquí
cd proyectos        # entrar en una carpeta
cd ..               # subir a la de arriba
mkdir tienda        # crear carpeta
cat pom.xml         # ver un archivo
java -jar app.jar   # ejecutar un programa
```

En Windows, PowerShell entiende `pwd`, `ls`, `cd` y `cat` como apodos de sus propias órdenes.

## ¿Cómo encuentra «java»?

Al escribir `java`, el sistema lo busca en una lista de carpetas: la variable **PATH**. Si ves «no se reconoce el comando», casi siempre el programa está instalado pero su carpeta no está en esa lista.

## Variables de entorno

Son valores que el sistema le pasa al programa al arrancar:

```bash
export PUERTO=8081          # Linux y macOS
```

```powershell
$env:PUERTO = "8081"        # PowerShell
```

Así se le da a una aplicación lo que cambia de un sitio a otro, como la dirección de la base o una contraseña, **sin escribirlo en el código**.

**Qué cedes:** la terminal no pregunta «¿estás seguro?». `rm` no manda a ninguna papelera.
