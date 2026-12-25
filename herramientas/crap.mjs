// CRAP = c² × (1 − cobertura)³ + c, función a función. Falla si alguna llega a 10. Uso: node crap.mjs <web|taller>
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { relative, resolve } from 'node:path';

const LIMITE = 10;
const RAIZ = resolve(import.meta.dirname, '..');
const leer = (ruta) => {
  const completa = resolve(RAIZ, ruta);
  if (!existsSync(completa)) throw new Error(`Falta ${ruta}: ejecuta antes las pruebas con cobertura`);
  return readFileSync(completa, 'utf8');
};

/** JaCoCo ya da la complejidad y las instrucciones cubiertas de cada método. */
function funcionesJava() {
  const xml = leer('taller/target/site/jacoco/jacoco.xml');
  return [...xml.matchAll(/<class name="([^"]+)"[^>]*>(.*?)<\/class>/gs)].flatMap(([, clase, cuerpo]) =>
    [...cuerpo.matchAll(/<method name="([^"]+)"[^>]*>(.*?)<\/method>/gs)].map(([, metodo, contadores]) => {
      const contar = (tipo) => new RegExp(`type="${tipo}" missed="(\\d+)" covered="(\\d+)"`).exec(contadores).slice(1).map(Number);
      const [perdidas, cubiertas] = contar('INSTRUCTION');
      const [a, b] = contar('COMPLEXITY');
      return { nombre: `${clase}.${metodo}`, complejidad: a + b, cobertura: cubiertas / (perdidas + cubiertas) };
    }),
  );
}

const dentro = (zona, { start, end }) =>
  (start.line > zona.start.line || (start.line === zona.start.line && start.column >= zona.start.column)) &&
  (end.line < zona.end.line || (end.line === zona.end.line && (end.column ?? Infinity) <= (zona.end.column ?? Infinity)));

/** La función que empieza más cerca del aviso de ESLint, en su misma línea. */
const buscarFuncion = (archivo, { line, column }) =>
  Object.entries(archivo.fnMap)
    .filter(([, f]) => f.decl.start.line === line || f.loc.start.line === line)
    .sort(([, a], [, b]) => Math.abs(a.decl.start.column - column) - Math.abs(b.decl.start.column - column))[0];

function coberturaDe(archivo, aviso) {
  const [id, funcion] = buscarFuncion(archivo, aviso) ?? [];
  if (!funcion) return 0; // sin datos se trata como sin probar
  const sentencias = Object.entries(archivo.statementMap).filter(([, s]) => dentro(funcion.loc, s));
  if (sentencias.length === 0) return archivo.f[id] > 0 ? 1 : 0;
  return sentencias.filter(([s]) => archivo.s[s] > 0).length / sentencias.length;
}

/** ESLint mide la complejidad y Vitest la cobertura; se unen por la posición de cada función. */
async function funcionesWeb() {
  const web = resolve(RAIZ, 'web');
  const { ESLint } = createRequire(resolve(web, 'package.json'))('eslint');
  const cobertura = JSON.parse(leer('web/coverage/coverage-final.json'));
  const eslint = new ESLint({ cwd: web, overrideConfig: { files: ['src/**'], rules: { complexity: ['error', 0] } } });
  const informes = await eslint.lintFiles(Object.keys(cobertura));
  return informes.flatMap(({ filePath, messages }) =>
    messages
      .filter((m) => m.ruleId === 'complexity')
      .map((m) => ({
        nombre: `${relative(web, filePath)}:${m.line}`,
        complejidad: Number(/complexity of (\d+)/.exec(m.message)[1]),
        cobertura: coberturaDe(cobertura[filePath], m),
      })),
  );
}

const funciones = process.argv[2] === 'web' ? await funcionesWeb() : funcionesJava();
const medidas = funciones
  .map((f) => ({ ...f, crap: f.complejidad ** 2 * (1 - f.cobertura) ** 3 + f.complejidad }))
  .sort((a, b) => b.crap - a.crap);
if (medidas.length === 0) throw new Error('No se midió ninguna función');
for (const m of medidas.slice(0, 3)) console.log(`CRAP ${m.crap.toFixed(1)}  complejidad ${m.complejidad}  cobertura ${Math.round(m.cobertura * 100)} %  ${m.nombre}`);
const malas = medidas.filter((m) => m.crap >= LIMITE);
console.log(`${medidas.length} funciones, ${malas.length} con CRAP de ${LIMITE} o más`);
for (const m of malas) console.error(`✘ ${m.nombre}: ${m.crap.toFixed(1)}`);
process.exitCode = malas.length > 0 ? 1 : 0;
