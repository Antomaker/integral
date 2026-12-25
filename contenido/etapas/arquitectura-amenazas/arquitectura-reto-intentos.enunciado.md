Escribe `Intentos`: decide si se deja probar una contraseña más.

- **`puede(quien)`**: `false` si ese `quien` lleva `maximo` fallos o más dentro de la ventana. Si no, `true`.
- **`fallo(quien)`**: apunta un fallo, a la hora que diga el reloj.
- **`acierto(quien)`**: olvida los fallos de ese `quien`.

Un fallo apuntado en el momento `t` cuenta mientras el reloj sea **menor** que `t + ventana`. Es una ventana que se mueve: cada fallo caduca por su cuenta.

Los fallos de uno no afectan a otro.
