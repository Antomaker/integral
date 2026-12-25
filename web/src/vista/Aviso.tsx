import { direccion } from '../dominio/direccion';

export function Aviso({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <main className="aviso">
      <h1>{titulo}</h1>
      <p>{texto}</p>
      <a className="boton" href={direccion({ tipo: 'mapa' })}>Ir al mapa</a>
    </main>
  );
}
