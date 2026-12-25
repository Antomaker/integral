Ya tienes textos. Falta convertirlos en una respuesta: **¿cuántas ofertas piden cada tecnología?** Esto es `contar.mjs`:

```js
const textos = ['Java y Spring Boot', 'JavaScript, React y más JavaScript', '<li>java</li> y Docker'];
const FORMAS = { Java: /\bjava\b/i, JavaScript: /\bjavascript\b/i, Docker: /\bdocker\b/i };

const cuenta = {};
for (const texto of textos) {
  for (const [nombre, forma] of Object.entries(FORMAS)) {
    if (forma.test(texto)) cuenta[nombre] = (cuenta[nombre] ?? 0) + 1;
  }
}
console.log(cuenta);
```

```text
{ Java: 2, JavaScript: 1, Docker: 1 }
```

## Dos detalles que cambian el resultado

- **Palabra entera.** `\b` marca el borde de una palabra. Buscando el trozo `java` saldrían 3 ofertas, porque está dentro de `JavaScript`.
- **Una vez por oferta.** La segunda repite JavaScript y cuenta uno. La pregunta es cuántas ofertas lo piden, no cuántas veces se escribe.

Al revisar el programa de esta app apareció otro riesgo: en un anuncio en inglés, *the rest of the team* contaría como API REST. Se evitó exigiendo mayúsculas. **Lee a mano unos cuantos resultados** antes de creerte un número.

## Qué puedes afirmar

- **Di de dónde sale:** qué portal, qué día y cuántas ofertas.
- **Desconfía de lo pequeño.** Con 20 ofertas, una sola mueve el porcentaje 5 puntos.
- **Un portal no es el mercado.** Otro país u otra web darían otros números.

El programa completo está en `herramientas/mercado.mjs`. Para actualizar los datos, desde `integral/`:

```bash
node herramientas/mercado.mjs
```

**Qué cedes:** contar palabras es rápido y se entiende, pero no distingue «imprescindible» de «se valora», ni «no hace falta saber Docker» de «Docker».

**En la entrevista:** este ejercicio es un proyecto que puedes enseñar: una pregunta, unos datos obtenidos con permiso, un programa con pruebas y una conclusión que dice sus límites.
