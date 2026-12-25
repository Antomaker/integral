// Arranca el taller (que enciende sus bases de datos) y la web. Ctrl+C los detiene.
import './atlas.mjs';
import './imagen.mjs'; // el taller la necesita antes de evaluar un reto
import { lanzar } from './procesos.mjs';

lanzar('taller', 'mvnw -q spring-boot:run');
lanzar('web', 'npm run dev');
