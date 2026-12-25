// Prepara la imagen donde se ejecutan los retos de Java. Repetirlo no cambia nada; solo la primera vez necesita red.
import { once } from 'node:events';
import { lanzar } from './procesos.mjs';

const ORDENES = [
  'mvnw -q -f java/pom.xml dependency:copy-dependencies -DincludeScope=runtime -DoutputDirectory=bibliotecas',
  'docker build --quiet --tag integral-java java',
];

for (const orden of ORDENES) {
  const [codigo] = await once(lanzar('taller', orden), 'exit');
  if (codigo !== 0) {
    console.error(`✘ No se pudo preparar la imagen de los retos: ${orden}`);
    process.exit(1);
  }
}
