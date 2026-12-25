Las props vienen de fuera. El **estado** es lo que el componente recuerda y puede cambiar.

```tsx
const [cantidad, setCantidad] = useState(0);

<button onClick={() => setCantidad(cantidad + 1)}>{cantidad}</button>
```

Al llamar a `setCantidad`, React vuelve a ejecutar el componente con el valor nuevo y cambia en la página solo lo que haya variado.

## El valor es una foto

```tsx
onClick={() => { setCantidad(cantidad + 1); setCantidad(cantidad + 1); }}
```

Suma **uno**, no dos. En esa ejecución `cantidad` vale 0 todo el rato, y las dos líneas piden «pon 1». Si el valor nuevo depende del anterior, pasa una función:

```tsx
onClick={() => { setCantidad((c) => c + 1); setCantidad((c) => c + 1); }}
```

Ahora suma dos.

## No modifiques: sustituye

```tsx
lista.push('Ratón');
setLista(lista);            // no se ve nada nuevo

setLista([...lista, 'Ratón']); // se ve
```

En el primer caso le das a React **la misma lista**, así que entiende que nada cambió.

## Dónde vive

En el componente más cercano que contenga a todos los que lo usan. Si el buscador y la lista necesitan el texto, el estado va en su padre: baja como prop, y el hijo avisa llamando a una función que también recibe.

Y si algo se puede **calcular**, no se guarda. El total de un carrito sale de sus líneas; guardarlo aparte es tener dos versiones que se pueden contradecir.

**Qué cedes:** no cambias un dato y ya está: pides el cambio y se ve en la siguiente ejecución. A cambio, la pantalla siempre corresponde al estado.

**En la entrevista:** «¿Por qué no se ve mi `push`?» «Porque la referencia es la misma. Hay que pasar una lista nueva».
