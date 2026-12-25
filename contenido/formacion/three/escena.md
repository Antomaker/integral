Three.js dibuja en 3D dentro de un `<canvas>`. Para ver algo hacen falta tres piezas: una **escena** con cosas dentro, una **cámara** que la mira y un **pintor** (*renderer*) que dibuja lo que ve la cámara.

Este es el cubo rojo de tu primer proyecto, completo:

```js
import * as THREE from 'three';

const escena = new THREE.Scene();
const cubo = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.MeshBasicMaterial({ color: 'red' }),
);
escena.add(cubo);

const camara = new THREE.PerspectiveCamera(75, 800 / 600);
camara.position.z = 3;

const pintor = new THREE.WebGLRenderer({ canvas: document.querySelector('canvas') });
pintor.setSize(800, 600);
pintor.render(escena, camara);
```

Se ejecuta con `npm install three vite` y `npx vite`.

## Los ejes

`x` va a la derecha, `y` hacia arriba y `z` **hacia ti**. Por eso la cámara se aleja con `z = 3`. Todo nace en el centro, en `(0, 0, 0)`.

## Si sale negro

| Causa | Qué pasa |
|---|---|
| La cámara sigue en el centro | Está **dentro** del cubo. Las caras solo se dibujan por fuera, así que no se ve nada |
| Falta `escena.add(cubo)` | El cubo existe, pero no está en la escena |
| No se llama a `render` después de cambiar algo | Se ve la imagen anterior |

`render` hace **una foto**. Si mueves el cubo después, hay que volver a llamarlo.

**Qué cedes:** Three.js añade bastante peso. En nuestra prueba, un ejemplo con Three.js salió en 743 kB, 187 kB comprimido. Para un icono que gira, una animación de CSS cuesta casi nada.

**En la entrevista:** «¿Qué necesitas como mínimo para ver algo en Three.js?» «Una escena con un objeto, una cámara colocada fuera de él y un renderer que llame a `render`».
