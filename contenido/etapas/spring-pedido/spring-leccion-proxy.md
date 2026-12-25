Tercera trampa, y la más difícil de ver. La anotación, ya lo sabes, **no hace nada por sí sola**. ¿Quién abre la transacción?

Cuando Spring crea tu `Tienda`, no entrega ese objeto. Entrega **otro que lo envuelve**: un *proxy*. Quien llama a `tienda.confirmar(…)` habla con el envoltorio, que abre la transacción, llama a tu método y, al volver, confirma o deshace.

Compruébalo: `tienda.getClass().getSimpleName()` no dice `Tienda`, sino `Tienda$$SpringCGLIB$$0`.

## La llamada que no pasa por la puerta

```java
@Service
public class Tienda {

    public void guardarTodos(List<Carrito> carritos) {
        for (Carrito carrito : carritos) {
            guardar(carrito);      // es this.guardar(…)
        }
    }

    @Transactional
    public void guardar(Carrito carrito) { … }
}
```

`guardar` se llama **desde dentro**, sobre `this`, que es tu objeto y no el envoltorio. Nadie abre la transacción. Si falla a medias, lo que cada repositorio ya guardó **se queda guardado**.

{{paso 5}}

## Cómo se evita

- Pon `@Transactional` en el método al que **llaman desde fuera**. Es lo habitual y basta casi siempre.
- Si cada carrito necesita su propia transacción, saca `guardar` a **otro** servicio e inyéctalo.

Por el mismo motivo no sirve en un método `private`: el envoltorio no puede interceptarlo.

## Lo que cedes

Te ahorras abrir, confirmar y deshacer en cada método. A cambio, el comportamiento depende de **quién llama**, y eso no se ve leyendo el método.
