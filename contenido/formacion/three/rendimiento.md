A 60 fotogramas por segundo tienes **16,7 ms** para cada uno. Antes de optimizar, mira en qué se van:

```js
console.log(pintor.info.render); // { calls, triangles, … }
```

## Las llamadas pesan más que los triángulos

Cada malla es, como mínimo, una **llamada de dibujo**: una orden a la tarjeta gráfica. Dibujamos 1.000 cubos de dos maneras, en este equipo:

| | Llamadas | Triángulos | Tiempo por fotograma |
|---|---|---|---|
| 1.000 `Mesh` | 1.000 | 12.000 | 15,9 ms |
| 1 `InstancedMesh` | 1 | 12.000 | 0,06 ms |

Los mismos triángulos y la misma imagen. El tiempo es el de preparar y mandar las órdenes, medido en JavaScript; en otro equipo cambiará, pero la diferencia es de ese orden.

## Muchos iguales: instancias

```js
const cubos = new THREE.InstancedMesh(geometria, material, 1000);
const matriz = new THREE.Matrix4();
for (let i = 0; i < 1000; i++) {
  matriz.setPosition(i % 40, Math.floor(i / 40), 0);
  cubos.setMatrixAt(i, matriz);
}
escena.add(cubos);
```

Si las mueves después, avisa con `cubos.instanceMatrix.needsUpdate = true`.

## Muchos distintos que no se mueven

Únelos en una sola geometría con `mergeGeometries`, de `BufferGeometryUtils`, o al exportar desde Blender.

## Por orden de lo que suele ayudar

1. Bajar las llamadas.
2. Limitar `setPixelRatio` a 2.
3. Reducir luces con sombra.
4. Texturas más pequeñas: una de 4096 × 4096 ocupa unos 64 MB en la tarjeta, aunque el archivo pese 1 MB.
5. Triángulos.

**Qué cedes:** unir o instanciar complica tratar cada pieza por separado: pulsarla, ocultarla o darle otro material. Hazlo cuando midas que hace falta.

**En la entrevista:** «Una escena va lenta. ¿Por dónde empiezas?» «Por medir. Miro `renderer.info`: si hay miles de llamadas, uso instancias o uno geometrías».
