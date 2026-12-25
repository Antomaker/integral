import { abrirLeccion } from '../borde/atlas';

export function Atlas({ leccion, hecha }: { leccion: string; hecha: boolean }) {
  return (
    <>
      <p role="status">{hecha ? 'Lección terminada. Puedes repetirla cuando quieras.' : 'Llega hasta el último paso de la lección y quedará marcada aquí.'}</p>
      <iframe className="atlas" src="/atlas/index.html" title="Atlas de Arquitectura 3D" onLoad={(e) => abrirLeccion(e.currentTarget.contentWindow, leccion)} />
    </>
  );
}
