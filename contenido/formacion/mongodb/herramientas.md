**Atlas** es MongoDB gestionado: ellos hacen copias, actualizan y escalan. Es lo que elige quien no quiere dedicar gente a mantener servidores.

## Aguantar una caída

Un *replica set* en **varias regiones y zonas** sigue en pie aunque falle un centro de datos entero.

## Proteger la conexión

**TLS** cifra lo que viaja y prueba quién está al otro lado, con **certificados**. Se usa entre cliente y servidor, y también entre los miembros del *replica set*. En Atlas viene activado; en tus propios servidores lo configuras tú, y lo primero es que cada miembro pueda demostrar su identidad.

## Quién puede llamar

| Opción | Qué hace |
|---|---|
| **IP access list** | Solo entran las direcciones de la lista, como un cortafuegos |
| **Network peering** | Une tu red privada con la de Atlas, sin pasar por internet |
| **Private endpoint** | Conecta con **un recurso concreto**, no con toda la red |

De arriba abajo, cada una expone menos.

## Las herramientas

- **Compass**: la ventana gráfica. Explora datos y enseña planes de `explain`.
- `mongodump`: exporta la base en BSON, para copias. `mongorestore` la recupera.
- **Atlas CLI**: lo mismo que la web, desde la terminal.

```bash
atlas clusters list
atlas accessList create 203.0.113.5 --type ipAddress
```

**Qué cedes:** pagas por el servicio y dependes de un proveedor. A cambio no eres tú quien se levanta de madrugada. Los comandos de Atlas son para leerlos: aquí no hay cuenta con la que ejecutarlos.
