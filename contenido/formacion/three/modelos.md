Los objetos de verdad no se escriben: se hacen en Blender y se cargan. El formato es **glTF**, y su versión en un solo archivo, `.glb`. Los edificios y el robot de esta app son así.

En Blender: Archivo → Exportar → glTF 2.0.

```js
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const gltf = await new GLTFLoader().loadAsync('/robot.glb');
escena.add(gltf.scene);
```

El archivo va en la carpeta `public` de Vite, y la dirección empieza por `/`.

## Animaciones

Un modelo puede traer sus movimientos, los **clips**:

```js
gltf.animations.map((clip) => clip.name);
// [ 'andar', 'construir', 'caerse', 'celebrar', 'reposo' ]

const mezclador = new THREE.AnimationMixer(gltf.scene);
const clip = THREE.AnimationClip.findByName(gltf.animations, 'andar');
mezclador.clipAction(clip).play();

// en el bucle, una vez por fotograma
mezclador.update(reloj.getDelta());
```

Sin `mezclador.update` el modelo se queda quieto. Para que se reproduzca una vez y se quede al final:

```js
accion.setLoop(THREE.LoopOnce, 1);
accion.clampWhenFinished = true;
```

## Si no carga

| Mensaje | Qué pasa |
|---|---|
| `Unexpected token '<', "<!doctype "…` | La dirección está mal. Vite contesta con la página de inicio, y el cargador intenta leer HTML como si fuera un modelo |
| No hay error y no se ve | Suele ser la escala o la cámara: el modelo es enorme, diminuto o está detrás |

## Que pese poco

Menos triángulos, texturas del tamaño que se ve y, si hace falta, compresión Draco o Meshopt.

**Qué cedes:** la compresión reduce la descarga, pero el navegador tiene que descomprimir y cargar otro programa para hacerlo. Con un modelo de 200 kB no compensa.

**En la entrevista:** «¿Por qué glTF?» «Es un estándar abierto pensado para transmitir: geometría, materiales y animaciones en un archivo, listo para la tarjeta gráfica».
