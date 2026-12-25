import { spawn } from 'node:child_process';
import { resolve } from 'node:path';

const RAIZ = resolve(import.meta.dirname, '..');
const MAVEN = process.platform === 'win32' ? '.\\mvnw.cmd' : './mvnw';

/** Lanza una orden fija (nunca con datos de fuera) en una carpeta de integral/ y devuelve el proceso. */
export const lanzar = (carpeta, orden) =>
  spawn(orden.replace(/^mvnw/, () => MAVEN), { cwd: resolve(RAIZ, carpeta), stdio: 'inherit', shell: true });
