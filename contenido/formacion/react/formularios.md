En un formulario, React guarda lo escrito y el campo lo enseña. Se llama **campo controlado**:

```tsx
const [nombre, setNombre] = useState('');

<label>
  Nombre <input value={nombre} onChange={(e) => setNombre(e.target.value)} />
</label>
```

Cada tecla cambia el estado y el estado vuelve al campo. Si pones `value` sin `onChange`, el campo no deja escribir y React avisa en la consola.

Al rodear el campo, `label` le da nombre: se puede pulsar el texto, y los lectores de pantalla lo leen.

## Enviar

```tsx
function enviar(evento: FormEvent) {
  evento.preventDefault();
  // …
}

<form onSubmit={enviar}>…<button>Guardar</button></form>
```

- Sin `preventDefault`, el navegador hace lo de siempre: envía el formulario y **recarga la página**, con lo que pierdes el estado.
- Va en `onSubmit` y no en el `onClick` del botón: así también vale la tecla Intro.

## Todo llega como texto

`e.target.value` es siempre un `string`. El precio se guarda como texto mientras se escribe y se convierte al enviar:

| Escribe | `Number(…)` | En el JSON |
|---|---|---|
| `120.5` | `120.5` | `120.5` |
| nada | `0` | `0` |
| `12,5` | `NaN` | `null` |

El último es una trampa: JSON no tiene `NaN`, así que `JSON.stringify` escribe `null`. La API responde que falta el precio, y quien lo escribió lo ve en pantalla. Con coma decimal, conviértela o avisa antes de enviar.

## Validar aquí no basta

Avisar en la pantalla ahorra un viaje. Pero cualquiera puede llamar a la API sin pasar por ella, así que **las reglas de verdad están en Spring**, con `@Valid`.

**Qué cedes:** un campo controlado son dos piezas por dato. Con veinte campos cansa, y una biblioteca como React Hook Form empieza a compensar.

**En la entrevista:** «¿Validas en el cliente o en el servidor?» «En los dos: en el cliente por comodidad, en el servidor porque es el que decide».
