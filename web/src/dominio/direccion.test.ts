import { expect, it } from 'vitest';
import { direccion, leerDireccion } from './direccion';

it('cada pantalla se recupera desde su dirección', () => {
  for (const pantalla of [{ tipo: 'inicio' }, { tipo: 'intro' }, { tipo: 'mapa' }, { tipo: 'empleo' }, { tipo: 'empleo', puesto: 'ia' }, { tipo: 'formacion', formacion: 'java' }, { tipo: 'tema', formacion: 'java', tema: 'clases' }, { tipo: 'practicar', formacion: 'java', tema: 'clases' }, { tipo: 'examen', tramo: 'java-objetos' }, { tipo: 'etapa', etapa: 'java-producto', paso: 'leccion' }, { tipo: 'repaso' }, { tipo: 'hoy' }, { tipo: 'ciudad' }, { tipo: 'pieza', etapa: 'java-producto' }, { tipo: 'practica', banco: 'java' }, { tipo: 'simulacro', banco: 'mongodb' }] as const) {
    expect(leerDireccion(direccion(pantalla))).toEqual(pantalla);
  }
});
it('escribe direcciones que se pueden compartir', () => {
  expect(direccion({ tipo: 'inicio' })).toBe('#/');
  expect(direccion({ tipo: 'intro' })).toBe('#/intro');
  expect(direccion({ tipo: 'mapa' })).toBe('#/tienda');
  expect(direccion({ tipo: 'formacion', formacion: 'f' })).toBe('#/formacion/f');
  expect(direccion({ tipo: 'tema', formacion: 'f', tema: 't' })).toBe('#/tema/f/t');
  expect(direccion({ tipo: 'practicar', formacion: 'f', tema: 't' })).toBe('#/practicar/f/t');
  expect(direccion({ tipo: 'examen', tramo: 't' })).toBe('#/examen/t');
  expect(direccion({ tipo: 'etapa', etapa: 'e', paso: 'p' })).toBe('#/etapa/e/p');
  expect(direccion({ tipo: 'ciudad' })).toBe('#/ciudad');
  expect(direccion({ tipo: 'pieza', etapa: 'e' })).toBe('#/ciudad/e');
  expect(direccion({ tipo: 'repaso' })).toBe('#/repaso');
  expect(direccion({ tipo: 'practica', banco: 'b' })).toBe('#/practica/b');
  expect(direccion({ tipo: 'simulacro', banco: 'b' })).toBe('#/simulacro/b');
});
it.each(['x#/tienda', '#/tienda/x', 'x#/empleo', 'x#/empleo/a', '#/empleo/a/b', 'x#/formacion/a', '#/formacion/a/b', 'x#/tema/a/b', '#/tema/a', '#/tema/a/b/c', 'x#/practicar/a/b', '#/practicar/a/b/c', 'x#/examen/a', '#/examen/a/b', '', '#', '#/', '#/otra/x/y', '#/etapa', '#/etapa/x', '#/etapa//y', '#/etapa/x/y/z', 'x#/etapa/x/y', '#/repaso/x', '#/practica', '#/practica/', '#/practica/a/b', '#/simulacro', 'x#/repaso', 'x#/ciudad', '#/ciudad/', 'x#/ciudad/a', '#/ciudad/a/b', 'x#/hoy', 'x#/intro', 'x#/empleo', '#/intro/x', '#/hoy/x', 'x#/practica/a', 'x#/simulacro/a', '#/simulacro/a/b'])('«%s» lleva al mapa', (hash) => {
  expect(leerDireccion(hash)).toEqual({ tipo: 'inicio' });
});
