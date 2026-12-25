# Seguridad del taller

**Español** · [English](Sandbox-security.md)

El taller ejecuta código arbitrario. Está pensado para que cada persona lo use **en su propio equipo**, no para publicarlo en internet.

## Protecciones

| Riesgo | Protección |
|---|---|
| Que alguien de la red lo use | Escucha solo en `127.0.0.1` |
| Que otra página abierta en el navegador lo llame | Rechaza las peticiones cuyo origen no sea la app |
| Que el código salga a internet | Contenedor de Java con `--network none` |
| Que agote el equipo | 256 MB de memoria, 2 CPU, 128 procesos y 5 s de ejecución |
| Que escriba en disco | Sistema de archivos de solo lectura y 32 MB temporales |
| Que gane permisos | Usuario sin privilegios, `--cap-drop ALL` y `no-new-privileges` |
| Que un reto de SQL dañe otras bases | Rol sin superusuario, consultas de 3 s como máximo y datos en memoria |

Cada reto de Java usa un contenedor nuevo que se borra al terminar. MongoDB comparte uno sin red, con una base nueva por reto.

## Lo que falta para abrirlo a internet

Un contenedor comparte el núcleo del sistema con el equipo, y un fallo del núcleo permitiría salir de él. Con usuarios desconocidos harían falta un aislamiento más fuerte (gVisor o máquinas virtuales ligeras), cuotas por persona e identificación.
