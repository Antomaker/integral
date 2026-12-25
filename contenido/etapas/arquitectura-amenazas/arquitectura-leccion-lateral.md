Alguien ha entrado en el programa que manda los correos, por un fallo en una de sus bibliotecas. No es grave: ahí no hay nada.

Pero desde ahí **puede hablar** con la base, con la API de administración y con las copias de seguridad, porque «están en la red interna». A eso se le llama **movimiento lateral**: entrar por donde es fácil y caminar hasta donde interesa.

{{paso 4}}

El fallo de diseño es la frase «dentro nos fiamos». Es una casa con una puerta blindada y ninguna puerta interior.

## Puertas dentro

| Defensa | Qué hace |
|---|---|
| **Separar la red** | el de los correos no puede ni llegar a la base |
| **Que cada servicio se identifique** | la base atiende a la API, no a «alguien de dentro» |
| **Menor privilegio** | aunque llegue, su cuenta solo hace lo suyo |
| **Bibliotecas al día** | quita la puerta por la que entró |

Ninguna lo para siempre. Cada una le quita un paso, y cada paso da tiempo a que alguien lo note.

## La pregunta útil

No es «¿pueden entrar?». Es: **si entran aquí, ¿hasta dónde llegan?** Hazla con cada pieza, y empieza por la que menos cuidas.

Se llama **radio de la explosión**. Un buen diseño no promete que no explote nada; promete que solo explote una habitación.

## Lo que cedes

Cada puerta interior es una regla que mantener y un sitio más donde algo legítimo se queda parado sin que se vea por qué. En una tienda con tres piezas, separar red y cuentas basta. Darle un certificado a cada servicio, quizá todavía no.
