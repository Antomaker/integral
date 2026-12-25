import assert from 'node:assert/strict';
import { test } from 'node:test';
import { contar, puestoDe, tecnologiasDe } from './mercado.mjs';

test('reconoce tecnologías enteras, no trozos de otra palabra', () => {
  assert.deepEqual(tecnologiasDe('<li>Java 17 y Spring&nbsp;Boot</li><li>Git</li>'), ['Java', 'Spring Boot', 'Git']);
  assert.deepEqual(tecnologiasDe('JavaScript, GitHub y reactivo'), ['JavaScript']);
  assert.deepEqual(tecnologiasDe('React.js, Next.js, postgres y k8s'), ['React', 'Next.js', 'SQL', 'PostgreSQL', 'Kubernetes']);
});
test('una tecnología cuenta una vez por oferta', () => {
  assert.deepEqual(tecnologiasDe('Docker, docker y DOCKER'), ['Docker']);
});
test('en inglés, «the rest» no es una API REST, ni un cursor es una herramienta de IA', () => {
  assert.deepEqual(tecnologiasDe('You will join the rest of the team. Agile mindset'), ['Scrum']);
  assert.deepEqual(tecnologiasDe('APIs REST'), ['REST']);
  assert.deepEqual(tecnologiasDe('RESTful services'), ['REST']);
  assert.deepEqual(tecnologiasDe('cursor de SQL'), ['SQL']);
});
test('el puesto sale del título; en backend solo interesa el que pide Java', () => {
  const puesto = (titulo, ...tecnologias) => puestoDe({ titulo, tecnologias });
  assert.equal(puesto('Desarrollador Full-Stack Java', 'Java'), 'fullstack');
  assert.equal(puesto('Backend Developer', 'Java'), 'backend-java');
  assert.equal(puesto('Desarrollador/a Java', 'Java'), 'backend-java');
  assert.equal(puesto('Backend Python', 'Python'), undefined);
  assert.equal(puesto('Front-end React', 'React'), 'frontend');
  assert.equal(puesto('Contador'), undefined);
});
test('cuenta por puesto y ordena de más a menos pedida', () => {
  const ofertas = [
    { titulo: 'DevOps', nivel: 'Junior', tecnologias: ['SQL', 'Docker'] },
    { titulo: 'DevOps', nivel: 'Senior', tecnologias: ['Docker'] },
    { titulo: 'Contador', nivel: 'Senior', tecnologias: ['SQL'] },
  ];
  assert.deepEqual(contar(ofertas), { devops: { ofertas: 2, deEntrada: 1, tecnologias: { Docker: 2, SQL: 1 } } });
});
