`PerspectiveCamera` imita al ojo: lo lejano se ve más pequeño.

```js
new THREE.PerspectiveCamera(75, ancho / alto, 0.1, 100);
```

| Valor | Qué es |
|---|---|
| `75` | El ángulo de visión **vertical**, en grados |
| `ancho / alto` | La proporción del lienzo |
| `0.1` y `100` | Lo más cerca y lo más lejos que se dibuja |

Lo que queda fuera de esas dos distancias no aparece. Con el límite lejano en 2 y el cubo a 3, la pantalla sale negra.

Para apuntar: `camara.lookAt(0, 0, 0)`.

## Cuando cambia el tamaño

Dibujamos el mismo cubo en un lienzo de 400 × 300 y luego en uno de 800 × 300:

| Qué se hizo | El cubo mide |
|---|---|
| Lienzo original | 78 × 78 |
| Cambiar solo el lienzo | **156** × 78: aplastado |
| Cambiar además `camara.aspect` | 156 × 78: igual de mal |
| Y llamar a `updateProjectionMatrix()` | 78 × 78 |

La cámara calcula su proyección una vez. Si cambias un valor suyo, tienes que pedirle que la rehaga:

```js
function ajustar() {
  const { clientWidth: ancho, clientHeight: alto } = lienzo;
  camara.aspect = ancho / alto;
  camara.updateProjectionMatrix();
  pintor.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  pintor.setSize(ancho, alto, false);
}
new ResizeObserver(ajustar).observe(lienzo);
```

- El `false` evita que Three.js escriba el tamaño en el estilo del lienzo: de eso se ocupa tu CSS.
- `setPixelRatio` da nitidez en pantallas densas. Con el límite en 2 no se dibujan 9 píxeles por cada uno en un móvil de densidad 3.

**Qué cedes:** más píxeles es más nitidez y más trabajo. De densidad 1 a 2 se pinta **cuatro** veces más.

**En la entrevista:** «Al cambiar la ventana, todo se ve estirado. ¿Qué falta?» «Actualizar `aspect` y llamar a `updateProjectionMatrix`».
