import { beforeEach, expect, it, vi } from 'vitest';
import type { Intento } from '../dominio/progreso';
import { crearAlmacen } from './almacen';

const intento = (id: string, fecha = '2026-12-10T00:00:00Z'): Intento => ({ id, actividad: 'a', fecha, acierto: true });
beforeEach(() => localStorage.clear());

it('lo guardado sigue ahí al volver a abrir, en orden de fecha', () => {
  crearAlmacen(localStorage).guardar([intento('b', '2026-12-11T00:00:00Z'), intento('a', '2026-12-10T00:00:00Z')]);
  expect(crearAlmacen(localStorage).leer().map((i) => i.id)).toEqual(['a', 'b']);
});

it('guardar dos veces el mismo intento deja uno', () => {
  const almacen = crearAlmacen(localStorage);
  almacen.guardar([intento('a')]);
  almacen.guardar([intento('a')]);
  expect(almacen.leer()).toHaveLength(1);
});

it('dos pestañas no se pisan', () => {
  const [una, otra] = [crearAlmacen(localStorage), crearAlmacen(localStorage)];
  una.leer();
  otra.leer();
  una.guardar([intento('a')]);
  otra.guardar([intento('b')]);
  window.dispatchEvent(new StorageEvent('storage', { key: 'integral:intento:b' }));
  expect(una.leer()).toHaveLength(2);
});

it('ignora lo dañado y lo ajeno', () => {
  localStorage.setItem('integral:intento:x', '{roto');
  localStorage.setItem('atlas-progreso', '{}');
  expect(crearAlmacen(localStorage).leer()).toEqual([]);
});

it('avisa al cambiar, hasta que te das de baja', () => {
  const almacen = crearAlmacen(localStorage);
  const avisar = vi.fn();
  const baja = almacen.suscribir(avisar);
  almacen.guardar([intento('a')]);
  baja();
  almacen.guardar([intento('b')]);
  expect(avisar).toHaveBeenCalledTimes(1);
});
