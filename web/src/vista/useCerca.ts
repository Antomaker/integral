import { useEffect, useState, type RefObject } from 'react';

/** Si el elemento está en pantalla. Lo 3D solo se dibuja entonces: el navegador no admite veinte escenas a la vez. */
export function useCerca(sitio: RefObject<Element | null>): boolean {
  const [cerca, setCerca] = useState(false);
  useEffect(() => {
    const vigia = new IntersectionObserver((cambios) => setCerca(cambios.some((c) => c.isIntersecting)));
    if (sitio.current) vigia.observe(sitio.current);
    return () => vigia.disconnect();
  }, [sitio]);
  return cerca;
}
