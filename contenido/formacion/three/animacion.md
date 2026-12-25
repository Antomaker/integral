Animar es cambiar algo un poco y volver a dibujar, muchas veces por segundo:

```js
const reloj = new THREE.Timer();

pintor.setAnimationLoop((ahora) => {
  reloj.update(ahora);
  cubo.rotation.y += reloj.getDelta();
  pintor.render(escena, camara);
});
```

`setAnimationLoop` llama a tu función antes de cada refresco de la pantalla. Con la pestaña oculta el navegador lo frena o lo detiene, y se ahorra batería.

## Por qué multiplicar por el tiempo

El primer intento suele ser `cubo.rotation.y += 0.01`. Suma lo mismo en cada fotograma, y no todas las pantallas dibujan los mismos:

| Pantalla | Giro en un segundo |
|---|---|
| 60 Hz | 0,6 radianes |
| 144 Hz | 1,44 radianes |

El mismo juego iría más del doble de rápido. `getDelta()` da los **segundos desde el fotograma anterior**. Si sumas `velocidad * delta`, el giro por segundo es igual en todas.

## `Clock` está retirado

Muchos tutoriales usan `new THREE.Clock()`. Desde la versión 183 avisa en la consola: «This module has been deprecated. Please use THREE.Timer instead». La diferencia que verás es que a `Timer` hay que llamarle `update` una vez por fotograma.

## No dibujes si no cambia nada

Si la escena está quieta, no hace falta un bucle: llama a `render` cuando algo cambie. En una tienda con un producto en 3D, es la diferencia entre gastar batería siempre o solo al girarlo.

**Qué cedes:** dibujar solo al cambiar obliga a acordarse de pedirlo en cada cambio. Si se olvida uno, la pantalla se queda atrás.

**En la entrevista:** «¿Para qué sirve el *delta*?» «Para que la velocidad dependa del tiempo y no de los fotogramas por segundo del equipo».
