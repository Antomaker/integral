Una buena instrucción es un buen encargo. Compara:

> Hazme un login.

> En `src/auth/`, añade `POST /auth/login` con correo y contraseña. Si falla, responde 401 sin decir cuál de los dos está mal. Usa el `PasswordEncoder` que ya hay. Escribe pruebas para: datos correctos, contraseña mala y correo que no existe. No añadas dependencias.

La segunda no es mejor por ser larga: cada frase cierra una decisión que el modelo tendría que adivinar.

## Las cuatro partes

1. **Resultado:** qué tiene que existir al acabar.
2. **Contexto:** dónde, y qué hay ya. Lo que no se deduce del código.
3. **Límites:** qué no debe tocar o hacer.
4. **Comprobación:** cómo sabrá que está bien.

La cuarta es la que más se olvida y la que más ayuda: con una prueba que ejecutar, corrige solo.

## Dentro de una aplicación

Cuando el texto lo escribe tu programa, separa lo tuyo de lo que viene de fuera:

```text
Clasifica la queja que hay entre las etiquetas.
Responde con una palabra: retraso, roto, equivocado u otro.

<queja>
El teclado llegó con dos teclas partidas.
</queja>
```

Uno o dos **ejemplos** de entrada y salida suelen fijar el formato mejor que un párrafo que lo describa.

## Si sale mal

Repetir lo mismo con mayúsculas no arregla nada. Pregúntate qué dato faltaba y dáselo. A la segunda corrección fallida, empieza una conversación nueva con el encargo mejor escrito: la vieja está llena de intentos malos.

**Qué cedes:** escribir el encargo lleva unos minutos. Si tardas menos en hacer el cambio tú, hazlo.

**En la entrevista:** «¿Cómo pides código a una IA?» «Digo el resultado, el contexto, los límites y cómo comprobarlo».
