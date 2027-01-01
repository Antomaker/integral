import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { crearAlmacen } from './borde/almacen';
import { archivos, lecciones } from './borde/archivos';
import { seguirAtlas } from './borde/atlas';
import { montarContenido } from './dominio/contenido';
import { App } from './vista/App';
import './estilo.css';

const contenido = montarContenido(archivos, lecciones);
const almacen = crearAlmacen(localStorage);
seguirAtlas(localStorage, almacen, contenido.etapas.flatMap((e) => e.actividades));

const raiz = document.getElementById('raiz');
if (!raiz) throw new Error('Falta #raiz en index.html');
createRoot(raiz).render(
  <StrictMode>
    <App contenido={contenido} almacen={almacen} />
  </StrictMode>,
);
