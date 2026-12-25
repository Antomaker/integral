**React Three Fiber** (R3F) deja escribir una escena de Three.js con componentes de React. No la sustituye: por debajo están los mismos objetos.

```bash
npm install three @react-three/fiber @react-three/drei
```

El mismo cubo, de dos maneras:

```js
const cubo = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.MeshStandardMaterial({ color: 'steelblue' }),
);
cubo.position.set(2, 0, 0);
escena.add(cubo);
```

```tsx
import { Canvas } from '@react-three/fiber';

<Canvas>
  <ambientLight intensity={0.5} />
  <directionalLight position={[2, 3, 4]} intensity={3} />
  <mesh position={[2, 0, 0]}>
    <boxGeometry args={[1, 1, 1]} />
    <meshStandardMaterial color="steelblue" />
  </mesh>
</Canvas>
```

## Cómo se traduce

- `new THREE.Mesh()` es `<mesh>`: la clase con la primera letra en minúscula.
- Lo que iba en el constructor va en `args`, como lista.
- Lo demás son props: `color`, `position={[x, y, z]}`. Con guion se llega más adentro: `position-x={2}`.
- La geometría y el material se colocan solos en la malla que los contiene.

## Lo que hace `<Canvas>`

Crea la escena, el pintor, el bucle y una cámara en `z = 5` con 75 grados. Se ajusta al tamaño de su contenedor, así que **el contenedor necesita altura**: con altura 0 no se ve nada.

Al desmontar un componente, R3F **llama a `dispose` por ti**. Lo comprobamos: al quitar dos cubos bajaron dos geometrías.

## Un detalle de `args`

Si `args` cambia, el objeto se construye de nuevo. Para que algo crezca, cambia `scale` y no las medidas de la geometría.

**Drei** es una biblioteca de ayudas ya hechas: `<OrbitControls />`, `useGLTF`, textos y entornos.

**Qué cedes:** otra dependencia y sus versiones: R3F 9 es la de React 19. Si tu página no usa React, Three.js solo es más ligero y suficiente.

**En la entrevista:** «¿R3F es más lento que Three.js?» «Dibuja lo mismo con los mismos objetos. Se vuelve lento si haces pasar cada fotograma por el estado de React».
