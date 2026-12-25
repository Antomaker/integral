// Qué piden las ofertas de empleo. Uso, desde integral/:  node herramientas/mercado.mjs
// Lee la API pública de Get on Board (https://www.getonbrd.com), que admite este uso sin clave si se cita la fuente.
// Solo guarda recuentos en contenido/mercado.json: ni textos de los anuncios ni datos de personas.
import { writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const API = 'https://www.getonbrd.com/api/v0';
const CATEGORIAS = ['programming', 'sysadmin-devops-qa', 'machine-learning-ai'];
const PAUSA = 1000; // Una petición por segundo: es su servidor, no el nuestro.

const palabra = (patron) => new RegExp(`(?<![\\w.])(?:${patron})(?![\\w])`, 'i');
const TECNOLOGIAS = Object.entries({
  Java: 'java', 'Spring Boot': 'spring ?boot|spring', JavaScript: 'javascript|js', TypeScript: 'typescript', React: 'react(?:\\.?js)?(?! native)', 'Next.js': 'next\\.?js', Angular: 'angular', Vue: 'vue(?:\\.?js)?',
  'Three.js': 'three\\.?js|react three fiber|r3f', 'Node.js': 'node(?:\\.?js)?', Python: 'python', '.NET': '\\.net|c#', PHP: 'php|laravel', Go: 'golang', SQL: 'sql|postgres(?:ql)?|mysql|oracle|sql server', PostgreSQL: 'postgres(?:ql)?', MongoDB: 'mongo(?:db)?',
  REST: /\bREST(?:ful)?\b/, Microservicios: 'microservicios?|microservices?', Kafka: 'kafka|rabbitmq', Git: 'git', Docker: 'docker', Kubernetes: 'kubernetes|k8s', AWS: 'aws|amazon web services', Azure: 'azure', GCP: 'gcp|google cloud',
  'CI/CD': 'ci ?/ ?cd|jenkins|github actions|gitlab ci', Pruebas: 'junit|jest|testing|pruebas unitarias|unit tests?|tdd', 'Agentes e IA': 'agentes? de ia|ai agents?|llms?|rag|mcp|claude(?: code)?|copilot|langchain|ia generativa|generative ai', Scrum: 'scrum|agile|ágil(?:es)?', Inglés: 'inglés|english',
}).map(([nombre, patron]) => [nombre, typeof patron === 'string' ? palabra(patron) : patron]); // REST distingue mayúsculas: «the rest» no lo es

const limpiar = (html) => html.replaceAll('&nbsp;', ' ').replaceAll(/<[^>]*>/g, ' ');

export function tecnologiasDe(html) {
  const texto = limpiar(html);
  return TECNOLOGIAS.filter(([, forma]) => forma.test(texto)).map(([nombre]) => nombre);
}

const PUESTOS = [
  ['fullstack', /full[ -]?stack/i],
  ['frontend', /front[ -]?end|\breact\b|\bangular\b|\bvue\b/i],
  ['devops', /devops|\bsre\b|cloud|plataforma|platform|infra/i],
  ['ia', /\bia\b|\bai\b|\bllms?\b|machine learning|\bml\b|agent/i],
  ['backend-java', /back[ -]?end|\bjava\b|spring/i],
];

/** El primero que encaja con el título. De backend solo interesa el que pide Java. */
export function puestoDe({ titulo, tecnologias }) {
  const puesto = PUESTOS.find(([, forma]) => forma.test(titulo))?.[0];
  return puesto === 'backend-java' && !tecnologias.includes('Java') ? undefined : puesto;
}

const DE_ENTRADA = new Set(['Junior', 'Sin experiencia']);

export function contar(ofertas) {
  const puestos = {};
  for (const oferta of ofertas) {
    const puesto = puestoDe(oferta);
    if (puesto === undefined) continue;
    const suyo = (puestos[puesto] ??= { ofertas: 0, deEntrada: 0, tecnologias: {} });
    suyo.ofertas += 1;
    if (DE_ENTRADA.has(oferta.nivel)) suyo.deEntrada += 1;
    for (const t of oferta.tecnologias) suyo.tecnologias[t] = (suyo.tecnologias[t] ?? 0) + 1;
  }
  for (const p of Object.values(puestos)) p.tecnologias = Object.fromEntries(Object.entries(p.tecnologias).toSorted(([, a], [, b]) => b - a));
  return puestos;
}

async function pedir(ruta) {
  const respuesta = await fetch(`${API}/${ruta}`, { headers: { accept: 'application/json' } });
  if (!respuesta.ok) throw new Error(`${ruta}: ${respuesta.status}`);
  await new Promise((seguir) => setTimeout(seguir, PAUSA));
  return respuesta.json();
}

async function ofertasDe(categoria, niveles) {
  const ofertas = [];
  for (let pagina = 1, total = 1; pagina <= total; pagina += 1) {
    const { data, meta } = await pedir(`categories/${categoria}/jobs?per_page=120&page=${pagina}`);
    total = meta.total_pages;
    for (const { id, attributes: a } of data) {
      ofertas.push({ id, titulo: a.title, nivel: niveles.get(String(a.seniority?.data?.id)) ?? '', tecnologias: tecnologiasDe([a.title, a.description, a.functions, a.desirable].join(' ')) });
    }
  }
  return ofertas;
}

async function principal() {
  const niveles = new Map((await pedir('seniorities')).data.map((n) => [n.id, n.attributes.name]));
  const todas = new Map();
  for (const categoria of CATEGORIAS) for (const oferta of await ofertasDe(categoria, niveles)) todas.set(oferta.id, oferta);
  const ofertas = [...todas.values()];
  const resultado = { fecha: new Date().toISOString().slice(0, 10), fuente: 'Get on Board', enlace: 'https://www.getonbrd.com', ofertas: ofertas.length, puestos: contar(ofertas) };
  await writeFile('contenido/mercado.json', `${JSON.stringify(resultado, null, 2)}\n`);
  console.log(`${ofertas.length} ofertas leídas`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await principal();
