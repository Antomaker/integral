/** Fisher-Yates. El azar entra como parámetro (Math.random en la app). */
export function barajar<T>(lista: readonly T[], azar: () => number): T[] {
  const resto = [...lista];
  const salida: T[] = [];
  while (resto.length > 0) salida.push(...resto.splice(Math.floor(azar() * resto.length), 1));
  return salida;
}
