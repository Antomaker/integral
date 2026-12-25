JavaScript libera solo la memoria que ya no usas. La de la **tarjeta gráfica**, no: hay que devolverla.

Lo medimos con `pintor.info.memory.geometries`:

| Paso | Geometrías |
|---|---|
| Antes | 1.010 |
| Añadir un cubo y dibujar | 1.011 |
| `escena.remove(cubo)` y dibujar | **1.011** |
| `cubo.geometry.dispose()` | 1.010 |

Quitar de la escena solo deja de dibujarlo.

## Qué se libera

Geometrías, materiales, texturas y el propio pintor:

```js
function cerrar(raiz) {
  pintor.setAnimationLoop(null);
  raiz.traverse((objeto) => {
    if (!(objeto instanceof THREE.Mesh)) return;
    objeto.geometry.dispose();
    for (const material of [objeto.material].flat()) material.dispose();
  });
  pintor.dispose();
}
```

`material.dispose()` **no** libera sus texturas, porque pueden estar en otro material. Si no se comparten, llama a `material.map?.dispose()`.

No liberes lo que otro objeto sigue usando. No falla, pero hay que volver a subirlo a la tarjeta.

## El límite de lienzos

Cada pintor ocupa un **contexto WebGL**, y el navegador admite pocos. Con 20 más en una página, Chrome avisó: «Too many active WebGL contexts. Oldest context will be lost», y el primero se quedó en blanco.

- Una lista de 30 productos no puede tener 30 lienzos. Dibuja solo los que se ven, o usa imágenes.
- Si al cambiar de pantalla no cierras el anterior, tras varias visitas empiezan a apagarse.

Esta app tiene ese problema con los escudos, y por eso solo dibuja los que están a la vista.

## Lo que también se queda

Los `addEventListener` sobre `window`, los `ResizeObserver` y el bucle de animación. Todo lo que enciendes, se apaga.

**Qué cedes:** cerrar y volver a abrir cuesta tiempo. Si alguien va y viene entre dos pantallas, puede compensar conservar un solo pintor.

**En la entrevista:** «¿Basta con `scene.remove`?» «No. Deja de dibujarlo, pero la geometría, los materiales y las texturas siguen en la tarjeta hasta llamar a `dispose`».
