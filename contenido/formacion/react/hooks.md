La búsqueda ya funciona, pero ocupa medio componente. Un **hook propio** es una función que empieza por `use` y reúne estado y efectos:

```ts
export function useProductos(texto: string): Carga {
  const [carga, setCarga] = useState<Carga>({ tipo: 'cargando' });

  useEffect(() => {
    const control = new AbortController();
    pedirProductos(texto, control.signal)
      .then((productos) => setCarga({ tipo: 'listo', productos }))
      .catch((error: Error) => {
        if (!control.signal.aborted) setCarga({ tipo: 'error', mensaje: error.message });
      });
    return () => control.abort();
  }, [texto]);

  return carga;
}
```

El componente se queda en lo suyo:

```tsx
export function Lista() {
  const [texto, setTexto] = useState('');
  const carga = useProductos(texto);
  // … pintar según carga.tipo
}
```

Así quedan tres piezas: `pedirProductos` sabe de HTTP, `useProductos` sabe cuándo pedir y `Lista` sabe pintar.

## Se comparte el código, no el estado

Si dos componentes usan `useProductos`, cada uno tiene su propia carga y hace su propia petición. Para compartir el dato, se pide en el padre y se pasa hacia abajo.

## Las dos reglas

1. Los hooks se llaman **arriba del componente**, nunca dentro de un `if`, un bucle o un `onClick`.
2. Solo se llaman desde componentes u otros hooks.

React los reconoce **por el orden** en que se llaman. Si un `if` salta uno, los siguientes se cruzan. El complemento `eslint-plugin-react-hooks` avisa de eso y de las dependencias que olvidas.

## Cuándo no hace falta un efecto

Si algo se calcula con las props y el estado, calcúlalo al pintar. Si ocurre porque alguien pulsó un botón, va en el `onClick`. El efecto queda para mantenerse al día con algo de fuera.

**Qué cedes:** el hook esconde la petición, y eso ayuda hasta que hay que averiguar quién la lanza. Un nombre claro lo compensa.

**En la entrevista:** «¿Por qué no se puede llamar a un hook dentro de un `if`?» «Porque React los identifica por el orden de llamada, y tiene que ser el mismo en cada pintada».
