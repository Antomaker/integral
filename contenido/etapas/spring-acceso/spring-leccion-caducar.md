Alguien copia el token de Ana. ¿Qué puede hacer? **Todo lo que pueda Ana**, hasta que caduque. El servidor no nota la diferencia: la firma es buena.

{{paso 5}}

La primera defensa es que dure poco. Si vale 15 minutos, el robo sirve 15 minutos.

Pero Ana no va a poner su contraseña cada 15 minutos. Por eso se dan **dos**:

| | Token de acceso | Token de renovación |
|---|---|---|
| Dura | minutos | días |
| Sirve para | todo | solo pedir otro de acceso |
| Se manda | en cada petición | cada 15 minutos, a una sola ruta |
| El servidor | comprueba la firma | lo tiene **apuntado** |

Como el de renovación está apuntado en la base, se puede tachar. Ana pulsa «cerrar sesión en todas partes» y en 15 minutos, como mucho, nadie entra.

## ¿Y echar a alguien ahora mismo?

Con solo la firma, no se puede. Hay que preguntar algo a la base en cada petición, y entonces has perdido la ventaja del token.

No es un fallo, es una elección: **¿cuántos minutos puede seguir dentro quien ya no debería?** Para una tienda, quince pueden valer. Para un banco, no.

## Dónde lo guarda el navegador

| Dónde | Lo puede leer un script malicioso | El navegador lo manda solo |
|---|---|---|
| `localStorage` | sí | no |
| cookie `HttpOnly` | no | sí |

Esa última columna trae otro ataque, el **CSRF**: una web ajena hace que tu navegador mande una petición a la tienda, y la cookie va con ella. Se evita con cookies `SameSite` y un número secreto en los formularios.

## Lo que cedes

Sesión o token, acceso largo o corto, cookie o `localStorage`: en ninguna fila hay una opción sin su ataque. Si tu web y tu API son una sola cosa, una sesión de las de siempre, con su cookie, suele ser más sencilla y mejor.
