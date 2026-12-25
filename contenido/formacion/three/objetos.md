Un objeto visible es una **malla** (`Mesh`): la unión de dos cosas.

- **Geometría:** la forma, hecha de triángulos. Un cubo son 12.
- **Material:** cómo se ve la superficie.

```js
const geometria = new THREE.BoxGeometry(1, 1, 1);
const rojo = new THREE.Mesh(geometria, new THREE.MeshBasicMaterial({ color: 'red' }));
const azul = new THREE.Mesh(geometria, new THREE.MeshBasicMaterial({ color: 'blue' }));
```

Los dos usan la **misma** geometría. Compartir geometrías y materiales ahorra memoria.

## Colocar

```js
rojo.position.set(2, 0, 0);
rojo.rotation.y = Math.PI / 2; // un cuarto de vuelta
rojo.scale.setScalar(1.5);
```

Los ángulos van en **radianes**: media vuelta es `Math.PI`. Para usar grados, `THREE.MathUtils.degToRad(90)`.

## Agrupar

```js
const grua = new THREE.Group();
grua.position.x = 2;

const gancho = new THREE.Object3D();
gancho.position.x = 1;
grua.add(gancho);
```

La posición de un hijo es **respecto a su padre**. El gancho dice `x = 1`, pero en el mundo está en 3. Si giras la grúa un cuarto de vuelta, el gancho gira con ella: lo medimos y pasa a estar en `x = 2`, `z = -1`.

Para saber dónde está de verdad:

```js
gancho.getWorldPosition(new THREE.Vector3());
```

Así se mueve una mano al mover el brazo, sin calcular nada.

**Qué cedes:** con grupos dentro de grupos, `position` deja de decirte dónde está algo en la escena. A cambio, mueves una máquina entera con una línea.

**En la entrevista:** «¿Qué es un grafo de escena?» «Un árbol de objetos donde cada hijo hereda la posición, el giro y la escala de su padre».
