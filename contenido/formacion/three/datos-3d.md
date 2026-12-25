Aquí se junta todo: productos que vienen de Spring Boot, React que guarda cuál está elegido y Three.js que los dibuja.

```tsx
type Producto = { id: number; nombre: string; precio: number };
type Props = { producto: Producto; x: number; elegido: boolean; alElegir: (id: number) => void };

function Producto3D({ producto, x, elegido, alElegir }: Props) {
  const malla = useRef<Mesh>(null);
  useFrame((_, delta) => {
    if (elegido && malla.current) malla.current.rotation.y += delta;
  });
  return (
    <mesh ref={malla} position={[x, 0, 0]}
      onClick={(e) => { e.stopPropagation(); alElegir(producto.id); }}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color={elegido ? 'gold' : 'steelblue'} />
    </mesh>
  );
}
```

## Los clics

R3F lanza el rayo por ti: `onClick`, `onPointerOver` y los demás funcionan en cualquier malla. Un detalle distinto de HTML: el clic llega a **todos los objetos que atraviesa el rayo**, también a los de detrás. `stopPropagation()` lo deja en el primero.

## El escaparate

```tsx
function Escaparate({ productos, elegido, alElegir }: EscaparateProps) {
  return (
    <section>
      <div style={{ height: 300 }}>
        <Canvas aria-hidden>
          <ambientLight intensity={0.5} />
          <directionalLight position={[2, 3, 4]} intensity={3} />
          {productos.map((p, i) => (
            <Producto3D key={p.id} producto={p} x={(i - (productos.length - 1) / 2) * 1.6}
              elegido={p.id === elegido} alElegir={alElegir} />
          ))}
        </Canvas>
      </div>
      <ul>…los mismos productos, con botones…</ul>
    </section>
  );
}
```

La cuenta de `x` los reparte alrededor del centro: con tres, en −1,6, 0 y 1,6.

## Quién hace qué

| Pieza | Se ocupa de |
|---|---|
| Spring Boot | Qué productos hay |
| `useProductos`, de la lección «Un hook propio» | Pedirlos: cargando, error o listo |
| El componente padre | Cuál está elegido, con `useState` |
| `Producto3D` | Dibujar uno y avisar del clic |
| `useFrame` | El giro, sin pasar por el estado |

`fetch` va **fuera** del lienzo. Si falla la API, enseñas un mensaje normal, en HTML.

## Probarlo

Los clics y las props se comprueban sin tarjeta gráfica con `@react-three/test-renderer`. Lo que no comprueba es si se ve bien: eso se mira.

**Qué cedes:** el 3D llama la atención y también tarda más en llegar, gasta batería y duplica trabajo. En una tienda real, ponlo donde ayude a decidir, como girar un producto, y no en toda la lista.

**En la entrevista:** este escaparate es un proyecto que enseña las tres partes a la vez: API, pantalla y 3D. Cuenta también por qué hay una lista de botones debajo.
