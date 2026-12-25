Una **imagen** es un paquete que no cambia: tu aplicación, su lenguaje y sus dependencias. Un **contenedor** es esa imagen en marcha. Es la misma relación que hay entre clase e instancia: de una imagen salen todos los contenedores que quieras.

```bash
docker run -d --name web1 tienda:1.0
docker run -d --name web2 tienda:1.0   # otra instancia de la misma imagen
```

## No es una máquina virtual

Una máquina virtual arranca un sistema operativo entero, con su propio kernel. Un contenedor es un **proceso del anfitrión, aislado**: usa el kernel que ya está en marcha. Por eso arranca en un instante y pesa menos.

El aislamiento lo ponen dos piezas de Linux:

- **Namespaces**: qué ve el proceso (sus archivos, su red, sus otros procesos).
- **Cgroups**: cuánto puede gastar (memoria, CPU).

En Windows y macOS no hay kernel de Linux, así que Docker Desktop mantiene una máquina virtual pequeña con uno, y los contenedores corren ahí.

## Docker no es el único

El formato de las imágenes es un estándar, **OCI**. Una imagen construida con Docker la ejecutan también Podman o containerd, que es lo que suele haber debajo de Kubernetes.

**Qué cedes:** al compartir el kernel, el aislamiento es menor que el de una máquina virtual. Para ejecutar código de desconocidos hacen falta más barreras.

**En la entrevista:** «¿En qué se diferencia un contenedor de una máquina virtual?» Una respuesta que funciona: «La máquina virtual virtualiza el hardware y arranca su propio kernel. El contenedor es un proceso aislado que comparte el del anfitrión: arranca antes y pesa menos, a cambio de un aislamiento menor».
