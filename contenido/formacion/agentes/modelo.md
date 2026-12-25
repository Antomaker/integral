Un **modelo de lenguaje** (LLM) recibe texto y calcula cuál es el siguiente trozo más probable. Lo añade y repite. Así escribe una respuesta entera.

Cada trozo es un **token**: una palabra, una parte de ella o un signo. Se cobra por tokens, los que envías y los que genera.

De ahí salen tres consecuencias que notarás enseguida:

| Lo que ves | Por qué |
|---|---|
| Inventa con seguridad | Escribe lo probable, no lo comprobado. Se llama **alucinación** |
| La misma pregunta da respuestas distintas | Elige entre varias continuaciones posibles |
| No conoce lo de ayer | Aprendió con textos hasta una fecha |

## Qué hacer con eso

- **Dale los datos**: el archivo, el error completo, la documentación de tu versión.
- **Déjale decir que no sabe**: «Si no está en el texto, dilo». La documentación de Anthropic lo recomienda para reducir invenciones.
- **Comprueba lo que se puede comprobar**: compila, pasa las pruebas, abre el enlace.

Ninguna de las tres las elimina.

## Qué modelo elegir

Los hay más capaces y más caros, y más rápidos y baratos. Un método que funciona: empieza con uno capaz hasta que la tarea salga bien, mide, y prueba uno más barato con las mismas pruebas. Si las pasa, quédate con él.

**Qué cedes:** a cambio de entender texto libre, pierdes la certeza de un `if`. Si una regla se puede escribir en código, escríbela en código.

**En la entrevista:** «¿Por qué alucina un modelo?» «Porque genera la continuación más probable, no consulta una verdad. Le doy las fuentes, le permito decir que no sabe y compruebo el resultado».
