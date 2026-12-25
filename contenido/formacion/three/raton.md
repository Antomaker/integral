En HTML pulsas un botón y él avisa. En 3D solo hay un `<canvas>`: el navegador no sabe qué cubo hay debajo del ratón. Se averigua lanzando un **rayo** desde la cámara.

```js
const rayo = new THREE.Raycaster();
const raton = new THREE.Vector2();

lienzo.addEventListener('click', (evento) => {
  const caja = lienzo.getBoundingClientRect();
  raton.x = ((evento.clientX - caja.left) / caja.width) * 2 - 1;
  raton.y = -((evento.clientY - caja.top) / caja.height) * 2 + 1;

  rayo.setFromCamera(raton, camara);
  const [primero] = rayo.intersectObjects(escena.children);
  if (primero) console.log(primero.object.name);
});
```

## Las dos cuentas

El rayo no quiere píxeles: quiere valores entre −1 y 1, con el centro en 0. Y la `y` lleva el signo cambiado, porque en la página crece **hacia abajo** y en 3D, hacia arriba.

Se restan `caja.left` y `caja.top` porque el lienzo casi nunca empieza en la esquina de la ventana. Con `window.innerWidth` funciona solo a pantalla completa.

## El resultado

Una lista ordenada **de cerca a lejos**. Normalmente interesa la primera. Mira también dentro de los grupos; si pasas `false` como segundo valor, no baja, y un modelo dentro de un grupo no se detecta.

Un modelo cargado tiene muchas mallas. `primero.object` puede ser «el tornillo 3» cuando querías «el robot»: sube por `parent` hasta el que te interesa.

## Mover la cámara con el ratón

```js
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const controles = new OrbitControls(camara, lienzo);
controles.enableDamping = true; // hay que llamar a controles.update() en el bucle
```

**Qué cedes:** el rayo prueba triángulos uno a uno. En un clic no se nota; en cada movimiento del ratón con modelos pesados, sí. Se prueba contra una caja simple e invisible.

**En la entrevista:** «¿Cómo detectas un clic en un objeto 3D?» «Paso el ratón a coordenadas de −1 a 1 y lanzo un rayo desde la cámara con `Raycaster`».
