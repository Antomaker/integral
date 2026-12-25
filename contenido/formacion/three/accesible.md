Un `<canvas>` es una imagen: un lector de pantalla no ve lo que hay dentro, el teclado no llega a los cubos y hay equipos donde no se dibuja. Si algo **solo** se puede hacer en 3D, parte de la gente se queda fuera.

## Lo mismo, en HTML

Pon al lado los mismos datos y acciones con elementos normales:

```tsx
<Canvas aria-hidden>…</Canvas>
<ul>
  {productos.map((p) => (
    <li key={p.id}>
      <button aria-pressed={p.id === elegido} onClick={() => alElegir(p.id)}>
        {p.nombre}: {p.precio} €
      </button>
    </li>
  ))}
</ul>
```

El cubo y el botón cambian el mismo estado. El lienzo lleva `aria-hidden` porque la lista ya lo cuenta todo. Si no hay lista, dale un nombre: `role="img"` y `aria-label="Teclado visto de frente"`.

## Movimiento reducido

Hay personas a las que el movimiento les provoca mareo, y lo indican en su sistema:

```js
const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reducido) cubo.rotation.y += delta;
```

Quita los giros automáticos y los vuelos de cámara. Lo que la persona mueve con su mano puede quedarse. Y lo que se mueva solo más de cinco segundos necesita un botón para pararlo.

## Cuando no hay 3D

Puede faltar WebGL, fallar la descarga o perderse el contexto. Crear el pintor lanza un error si no hay WebGL: captúralo y enseña una imagen.

```js
try {
  pintor = new THREE.WebGLRenderer({ canvas });
} catch {
  mostrarImagen();
}
```

## No bloquees la página

El modelo se carga después del contenido. Que se puedan leer el nombre y el precio mientras el teclado en 3D aún baja.

**Qué cedes:** mantienes dos representaciones de lo mismo. Si las dos salen de los mismos datos, no se separan.

**En la entrevista:** «¿Es accesible una escena 3D?» «Por sí sola, no. Ofrezco los mismos datos y acciones en HTML y respeto `prefers-reduced-motion`».
