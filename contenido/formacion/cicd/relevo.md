Llega la versión nueva. Si apagas la vieja para encender la nueva, hay un hueco.

Lo medimos: un servidor con unas 70 peticiones por segundo y un segundo de reinicio.

| | Peticiones perdidas |
|---|---|
| Una copia que se reinicia | 66 de 108 |
| Dos copias, por turnos | 0 o 1 |
| Dos, esperando a vaciar antes de cerrar | 0 |

La última fila es el detalle que se olvida: primero se **saca** la copia del reparto, se espera a que acabe lo que tiene, y después se cierra.

## Tres maneras

- **Por turnos** (*rolling*): se cambian de una en una. Barato. Durante un rato conviven las dos versiones.
- **Azul y verde**: hay dos entornos completos. Se prepara el verde y se mueve todo el tráfico de golpe. Volver es moverlo otra vez. Cuesta el doble de máquinas mientras dura.
- **Canario**: la nueva recibe un 5 %. Si los errores no suben, más. Limita a cuántos afecta un fallo, pero hay que **medir**, y con poco tráfico el 5 % no dice nada.

## Conviven: la base también

Las dos versiones usan la misma base de datos. Si la nueva cambia `nombre` por `nombre_completo`, la vieja se rompe. Se hace en pasos:

1. Añadir la columna nueva.
2. Publicar código que escribe en las dos.
3. Copiar los datos antiguos.
4. Publicar código que solo usa la nueva.
5. Borrar la vieja, en otro despliegue.

Cada paso funciona con la versión anterior, así que se puede volver.

## Volver atrás

Volver es publicar la imagen **anterior**, que ya está construida. Sin compilar y sin prisas. Practícalo antes de necesitarlo.

Lo que no vuelve son los datos: una columna borrada, un correo enviado.

Otra opción es un **interruptor** (*feature flag*): el código nuevo llega apagado y se enciende desde la configuración.

**Qué cedes:** cada interruptor es un `if` más, con dos caminos que probar. Al acabar se borra.

**En la entrevista:** «¿Cómo despliegas sin cortar el servicio?» Varias copias, comprobar que la nueva está sana, vaciar antes de cerrar y una base que sirva a las dos versiones.
