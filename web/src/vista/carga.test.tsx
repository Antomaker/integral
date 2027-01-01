import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { Carga } from './Carga';
import { prepararNavegador } from './entorno.test.util';

prepararNavegador();

it('avisa mientras llega y después lo enseña', async () => {
  let llegar: (texto: string) => void = () => undefined;
  const descarga = new Promise<string>((resolve) => { llegar = resolve; });
  const cargar = () => descarga;
  render(<Carga cargar={cargar}>{(texto) => <p>{texto}</p>}</Carga>);
  expect(screen.getByRole('status').textContent).toBe('Cargando…');
  llegar('Ya está');
  await screen.findByText('Ya está');
  expect(screen.queryByRole('status')).toBeNull();
});

it('si no llega, lo dice y deja recargar la página', async () => {
  const reload = vi.fn();
  vi.stubGlobal('location', { reload });
  const cargar = () => Promise.reject(new Error('sin red'));
  render(<Carga cargar={cargar}>{() => <p>Nunca</p>}</Carga>);
  expect((await screen.findByRole('alert')).textContent).toContain('No se ha podido descargar');
  await userEvent.click(screen.getByRole('button', { name: 'Recargar la página' }));
  expect(reload).toHaveBeenCalledOnce();
});
