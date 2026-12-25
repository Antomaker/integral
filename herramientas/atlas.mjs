// Actualiza `atlas/` desde el proyecto original, si está al lado. En una descarga limpia no está, y vale la copia.
import { cpSync, existsSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const ORIGINAL = resolve(import.meta.dirname, '../../atlas');
const COPIA = resolve(import.meta.dirname, '../atlas');

if (existsSync(resolve(ORIGINAL, 'atlas-arquitectura.html'))) {
  rmSync(COPIA, { recursive: true, force: true }); // lo borrado en el original también se borra aquí
  cpSync(ORIGINAL, COPIA, { recursive: true });
}
