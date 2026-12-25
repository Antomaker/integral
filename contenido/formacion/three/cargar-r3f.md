Con Drei, cargar un modelo es una línea:

```tsx
import { useGLTF } from '@react-three/drei';

function Robot() {
  const { scene } = useGLTF('/robot.glb');
  return <primitive object={scene} />;
}
```

`<primitive>` mete en la escena un objeto de Three.js que ya existe.

## Mientras carga

`useGLTF` **suspende** el componente hasta tener el archivo. `Suspense` dice qué se ve entre tanto:

```tsx
<Canvas>
  <Suspense fallback={null}>
    <Robot />
  </Suspense>
</Canvas>
```

Lo que está fuera de `Suspense` se sigue viendo. Rodea el modelo, no la escena entera. Para empezar a bajarlo antes: `useGLTF.preload('/robot.glb')`.

## Si falla

El error sale al pintar, y un `try` no lo atrapa. Hace falta un **límite de error**, un componente de clase con `getDerivedStateFromError`, alrededor del `Suspense`. En la prueba, con el archivo ausente, el límite recogió el fallo y el resto del lienzo siguió en pie.

## Dos robots y solo aparece uno

```tsx
<group position-x={-2}><Robot /></group>
<group position-x={2}><Robot /></group>
```

Solo se ve el **último**. `useGLTF` guarda el archivo y devuelve siempre el mismo objeto, y en Three.js un objeto tiene un único padre: al añadirlo al segundo grupo, sale del primero. Usa copias:

```tsx
import { Clone } from '@react-three/drei';

<Clone object={scene} />
```

Las copias comparten geometrías y materiales, así que gastan poco más.

## Animaciones

```tsx
const { scene, animations } = useGLTF('/robot.glb');
const { ref, actions } = useAnimations(animations);
useEffect(() => { actions.andar?.play(); }, [actions]);

return <group ref={ref}><Clone object={scene} /></group>;
```

`useAnimations` crea el mezclador y lo actualiza en cada fotograma.

**Qué cedes:** la caché hace que el segundo robot sea inmediato, pero el modelo sigue en memoria aunque nadie lo use. `useGLTF.clear('/robot.glb')` lo olvida.

**En la entrevista:** «Pones el mismo modelo dos veces y solo sale una. ¿Por qué?» «Es el mismo objeto, y solo puede tener un padre. Hay que clonarlo».
