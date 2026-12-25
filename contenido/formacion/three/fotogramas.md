Para animar en R3F, `useFrame` ejecuta tu función en cada fotograma:

```tsx
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Mesh } from 'three';

function Caja() {
  const malla = useRef<Mesh>(null);
  useFrame((_, delta) => {
    if (malla.current) malla.current.rotation.y += delta;
  });
  return (
    <mesh ref={malla}>
      <boxGeometry />
      <meshStandardMaterial color="steelblue" />
    </mesh>
  );
}
```

`useRef` guarda el objeto de Three.js, y se cambia **directamente**. `delta` son los segundos desde el fotograma anterior, como en `Timer`.

## El error más común

```tsx
const [giro, setGiro] = useState(0);
useFrame((_, delta) => setGiro((g) => g + delta)); // no
return <mesh rotation-y={giro}>…</mesh>;
```

Se ve igual, pero cada fotograma **vuelve a ejecutar el componente**. Lo contamos:

| | Fotogramas | Veces que se ejecuta el componente |
|---|---|---|
| Con `useState` | 176 | 177 |
| Con `useRef` | 50 | 2, una por cada caja |

Con una caja no se nota. Con cien, React trabaja cien veces por fotograma para mover un número.

## La regla

| Cambia… | Va en |
|---|---|
| En cada fotograma: giro, posición | `useRef` y `useFrame` |
| Cuando alguien hace algo: elegido, color | `useState` |

Tampoco crees objetos dentro de `useFrame`. Un `new THREE.Vector3()` por fotograma son 60 por segundo que luego hay que recoger, y eso da tirones. Crea uno fuera y reutilízalo.

## Dibujar solo cuando cambia

```tsx
<Canvas frameloop="demand">
```

Con `demand`, R3F dibuja cuando cambian las props y se queda quieto el resto. En la prueba: 0 fotogramas en un segundo sin cambios. Si modificas algo con un `ref`, avisa con `invalidate()`, que da `useThree`.

`useFrame` solo funciona **dentro** de `<Canvas>`. En el componente que lo contiene da error.

**Qué cedes:** al cambiar el objeto por tu cuenta, React no sabe en qué giro está. Es una salida a propósito de su modelo, y solo para lo que se mueve sin parar.

**En la entrevista:** «¿Por qué no usar `useState` para animar?» «Porque ejecuta el componente en cada fotograma. Cambio el objeto con una referencia en `useFrame`».
