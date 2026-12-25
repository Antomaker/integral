import { z } from 'zod';

/** Un sitio de la red, con el dominio a la vista para saber adónde lleva. */
export type Sitio = { enlace: string; dominio: string };
export type Vacante = {
  id: string; titulo: string; empresa: string; nivel: string; deEntrada: boolean; remoto: boolean; lugar: string; publicada: string;
  /** En dólares al mes, como lo da Get on Board. */
  sueldo: { minimo: number; maximo: number } | undefined;
  aplicar: Sitio;
  web: Sitio | undefined;
};
export type Vacantes = { vacantes: Vacante[]; hayMas: boolean };

// Los números son los de Get on Board (/api/v0/seniorities).
const NIVELES = new Map([[1, 'Sin experiencia'], [2, 'Junior'], [3, 'Semi Senior'], [4, 'Senior'], [5, 'Expert']]);
const DE_ENTRADA = new Set([1, 2]);

const Empresa = z.object({ name: z.string().min(1), web: z.url({ protocol: /^https?$/ }).optional().catch(undefined) });
const Oferta = z.object({
  id: z.string().min(1),
  links: z.object({ public_url: z.url({ protocol: /^https$/ }) }),
  attributes: z.object({
    title: z.string().min(1),
    published_at: z.int().positive(),
    remote: z.boolean(),
    remote_modality: z.string().nullish(),
    countries: z.array(z.string()),
    min_salary: z.number().nullish(),
    max_salary: z.number().nullish(),
    seniority: z.object({ data: z.object({ id: z.number() }).nullish() }),
    company: z.object({ data: z.object({ attributes: Empresa }) }).optional().catch(undefined),
  }),
});
type Atributos = z.infer<typeof Oferta>['attributes'];
const Respuesta = z.object({ data: z.array(z.unknown()), meta: z.object({ total_pages: z.number() }) });

/** Una oferta mal formada se descarta; una respuesta mal formada es un error. */
export function leerVacantes(datos: unknown): Vacantes {
  const { data, meta } = Respuesta.parse(datos);
  const ofertas = data.flatMap((d) => Oferta.safeParse(d).data ?? []);
  return { vacantes: ofertas.map(aVacante).toSorted((a, b) => interes(b) - interes(a)), hayMas: meta.total_pages > 1 };
}

const interes = ({ deEntrada, remoto }: Vacante) => 2 * Number(deEntrada) + Number(remoto);

function aVacante({ id, links, attributes: a }: z.infer<typeof Oferta>): Vacante {
  const nivel = a.seniority.data?.id ?? 0;
  return {
    id, titulo: a.title, ...empresaDe(a),
    nivel: NIVELES.get(nivel) ?? 'Nivel sin indicar', deEntrada: DE_ENTRADA.has(nivel),
    remoto: a.remote, lugar: lugarDe(a), publicada: new Date(a.published_at * 1000).toISOString(),
    sueldo: sueldoDe(a), aplicar: sitio(links.public_url),
  };
}

function empresaDe({ company }: Atributos): Pick<Vacante, 'empresa' | 'web'> {
  if (!company) return { empresa: 'Empresa sin indicar', web: undefined };
  const { name, web } = company.data.attributes;
  return { empresa: name, web: web ? sitio(web) : undefined };
}

const sueldoDe = ({ min_salary, max_salary }: Atributos): Vacante['sueldo'] =>
  min_salary && max_salary ? { minimo: min_salary, maximo: max_salary } : undefined;

function lugarDe({ remote, remote_modality, countries }: Atributos): string {
  if (remote) return remote_modality === 'remote_local' ? 'Remoto, solo desde ciertos países' : 'Remoto';
  return countries.join(', ') || 'Lugar sin indicar';
}

function sitio(direccion: string): Sitio {
  const { href, host } = new URL(direccion);
  return { enlace: href, dominio: host };
}
