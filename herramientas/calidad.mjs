// Todos los controles, en orden. Se detiene en el primero que falla. Necesita Docker encendido.
// Uso: node calidad.mjs [web|taller]. Sin parte, pasa las dos.
import { once } from 'node:events';
import './atlas.mjs'; // la web se compila con la copia del atlas
import { lanzar } from './procesos.mjs';

const CONTROLES = [
  ['web', '.', 'node --test "herramientas/*.test.mjs"'],
  ['web', 'web', 'npx tsc --noEmit'],
  ['web', 'web', 'npx eslint .'],
  ['web', 'web', 'npx vitest run --coverage'],
  ['web', '.', 'node herramientas/crap.mjs web'],
  ['web', 'web', 'npx jscpd src ../herramientas --min-tokens 50 --threshold 0 --reporters console'],
  ['web', 'web', 'npx stryker run'],
  ['web', 'web', 'npx vite build --logLevel warn'],
  ['taller', '.', 'node herramientas/imagen.mjs'],
  ['taller', 'taller', 'mvnw -q -B verify'],
  ['taller', '.', 'node herramientas/crap.mjs taller'],
];

const pedida = process.argv[2];
const elegidos = CONTROLES.filter(([parte]) => pedida === undefined || parte === pedida);
if (elegidos.length === 0) {
  console.error(`✘ No existe la parte «${pedida}»: usa web o taller`);
  process.exit(1);
}

for (const [, carpeta, orden] of elegidos) {
  console.log(`\n── ${carpeta}: ${orden}`);
  const [codigo] = await once(lanzar(carpeta, orden), 'exit');
  if (codigo !== 0) {
    console.error(`\n✘ No pasa: ${orden}`);
    process.exit(1);
  }
}
console.log('\n✔ Todos los controles pasan');
