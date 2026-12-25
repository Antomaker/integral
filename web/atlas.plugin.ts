import { readFileSync, readdirSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import type { Plugin } from 'vite';

const CARPETA = resolve(import.meta.dirname, '../atlas');
const VESTIDO = resolve(import.meta.dirname, 'atlas.vestido.html');
const TIPOS: Record<string, string> = { '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.html': 'text/html' };
// La página del atlas es un fragmento: su servidor lo envuelve al publicar y aquí se hace igual.
const CABECERA =
  '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
  '<style>html,body{height:100%}body{margin:0}[hidden]{display:none!important}</style></head><body>';

/** Lo que el atlas publica. `atlas/` es una copia que mantiene `herramientas/atlas.mjs`: no se edita aquí. */
function archivos(): Map<string, string> {
  const pagina = readFileSync(resolve(CARPETA, 'atlas-arquitectura.html'), 'utf8');
  const sueltos = ['css', 'js', '3d'].flatMap((carpeta) =>
    readdirSync(resolve(CARPETA, carpeta))
      .filter((nombre) => extname(nombre) in TIPOS)
      .map((nombre): [string, string] => [`${carpeta}/${nombre}`, readFileSync(resolve(CARPETA, carpeta, nombre), 'utf8')]),
  );
  return new Map([['index.html', `${CABECERA}${pagina}${readFileSync(VESTIDO, 'utf8')}</body></html>`], ...sueltos]);
}

/** Sirve el atlas en /atlas/ al desarrollar y lo añade a la compilación. */
export function atlas(): Plugin {
  return {
    name: 'atlas',
    configureServer(servidor) {
      servidor.middlewares.use('/atlas', (peticion, respuesta, siguiente) => {
        const ruta = new URL(peticion.url ?? '/', 'http://atlas').pathname.slice(1) || 'index.html';
        const contenido = archivos().get(ruta);
        if (contenido === undefined) {
          siguiente();
          return;
        }
        respuesta.setHeader('Content-Type', `${TIPOS[extname(ruta)]}; charset=utf-8`);
        respuesta.setHeader('Cache-Control', 'no-store');
        respuesta.end(contenido);
      });
    },
    generateBundle() {
      for (const [ruta, source] of archivos()) this.emitFile({ type: 'asset', fileName: `atlas/${ruta}`, source });
    },
  };
}
