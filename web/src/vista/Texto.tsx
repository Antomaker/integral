import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export function Texto({ children }: { children: string }) {
  return (
    <div className="texto">
      <Markdown remarkPlugins={[remarkGfm]}>{children}</Markdown>
    </div>
  );
}

/** Markdown dentro de un botón: sin el párrafo, que ahí no es HTML válido. */
export function TextoEnLinea({ children }: { children: string }) {
  return <Markdown components={{ p: ({ children: hijos }) => <>{hijos}</> }}>{children}</Markdown>;
}
