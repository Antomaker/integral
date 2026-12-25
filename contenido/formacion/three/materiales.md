El material decide cómo responde la superficie a la luz.

| Material | Luz | Para qué |
|---|---|---|
| `MeshBasicMaterial` | No la usa | Colores planos, pruebas |
| `MeshLambertMaterial` | Sí, simple | Mates baratos |
| `MeshStandardMaterial` | Sí, física | Lo habitual, y lo que traen los modelos |

Cambia el cubo rojo a `MeshStandardMaterial` y la pantalla se queda **negra**. No está roto: no hay luz.

```js
escena.add(new THREE.AmbientLight('white', 0.5));

const sol = new THREE.DirectionalLight('white', 3);
sol.position.set(1, 2, 3);
escena.add(sol);
```

- `AmbientLight` ilumina todo por igual. Sola, deja las cosas planas.
- `DirectionalLight` llega en una dirección, como el sol. Da volumen.

## Rugosidad y metal

```js
new THREE.MeshStandardMaterial({ color: 'white', roughness: 0.2, metalness: 1 });
```

`roughness` va de 0, espejo, a 1, mate. `metalness`, de 0 a 1. Un metal casi no tiene color propio: **refleja lo que le rodea**. Sin nada alrededor sale muy oscuro, aunque haya luz. Se le da un entorno con `escena.environment`.

## Texturas y color

Una imagen de **color** tiene que decir en qué espacio está:

```js
const textura = await new THREE.TextureLoader().loadAsync('/madera.jpg');
textura.colorSpace = THREE.SRGBColorSpace;
```

Sin esa línea, un gris de valor 128 se dibuja como 188: todo sale lavado. Los modelos glTF ya lo traen puesto.

**Qué cedes:** cada luz encarece todos los materiales que la usan. Una ambiente y una direccional bastan para empezar.

**En la entrevista:** «He puesto un material estándar y sale negro. ¿Por qué?» «Porque necesita luz, y no hay ninguna en la escena».
