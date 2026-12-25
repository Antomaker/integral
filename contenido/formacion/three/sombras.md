Las sombras vienen apagadas porque cuestan. Para verlas hay que encender **cuatro** cosas:

```js
pintor.shadowMap.enabled = true; // 1. el pintor las calcula
sol.castShadow = true;           // 2. esta luz las produce
cubo.castShadow = true;          // 3. este objeto la proyecta
suelo.receiveShadow = true;      // 4. este otro la recibe
```

Quitamos una cada vez y medimos el suelo bajo el cubo: con las cuatro sale oscuro, y **si falta cualquiera, no hay sombra** ni aviso.

## Cómo funciona

El pintor dibuja la escena **desde la luz** y anota la distancia a lo primero que encuentra. Al dibujar desde la cámara, compara: si algo estaba más cerca de la luz, ese punto queda en sombra.

De ahí salen los dos ajustes que más se tocan:

```js
sol.shadow.mapSize.set(2048, 2048); // más detalle
sol.shadow.camera.left = -10;       // hasta dónde alcanza
sol.shadow.camera.right = 10;
```

- **Sombra a cuadros:** el mapa es pequeño para la zona que cubre. Reduce la zona antes que subir el tamaño.
- **Sombra cortada:** el objeto queda fuera de la zona de esa cámara.

## Rayas en la superficie

Si una cara iluminada sale rayada, se está dando sombra a sí misma por falta de precisión. Un `sol.shadow.bias` pequeño y negativo, como `-0.0005`, lo corrige. Si te pasas, la sombra se despega del objeto.

## Alternativas baratas

- Una mancha oscura y transparente bajo el objeto. Muchas veces basta.
- Sombras ya pintadas en la textura desde Blender, si nada se mueve.

**Qué cedes:** cada luz con sombra vuelve a dibujar la escena. Con una `PointLight` son seis veces, porque mira en todas direcciones.

**En la entrevista:** «No salen las sombras. ¿Qué revisas?» «Pintor, luz, quien proyecta y quien recibe: hacen falta las cuatro».
