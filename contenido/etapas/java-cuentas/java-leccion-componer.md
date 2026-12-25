Ana compra en la tienda. También trabaja en el almacén, y los sábados atiende reclamaciones. ¿Qué clase es?

```java
class ClienteAlmacen extends …
class ClienteReclamaciones extends …
class ClienteAlmacenReclamaciones extends …
```

Con tres papeles que se combinan salen siete clases. Con cuatro, quince. Y como un objeto no cambia de clase, el día que Ana deje el almacén habrá que crearla de nuevo.

## Ser o tener

Dilo en voz alta:

- Un cliente **es una** cuenta. Siempre, toda su vida. → Heredar.
- Una empleada **tiene** permisos. Hoy dos, mañana tres. → Guardarlos.

Lo segundo se llama **componer**: en vez de una clase por combinación, un dato dentro.

```java
final class Empleado extends Cuenta {
    private final Set<String> permisos;

    Empleado(String nombre, Set<String> permisos) {
        super(nombre);
        this.permisos = Set.copyOf(permisos);
    }

    boolean tiene(String permiso) {
        return permisos.contains(permiso);
    }
}
```

`Set.copyOf` hace lo mismo que `List.copyOf`: una copia que nadie puede cambiar desde fuera. Aquí importa más que nunca, porque quien conserve el conjunto original podría **añadirse un permiso** después.

{{paso 4}}

Encaja con lo que guarda la base: una persona tiene roles, y cada rol, permisos. La clase no los inventa; los recibe ya leídos.

## Un error con muchos años

Java trae una clase `Stack`, una pila: se pone y se quita solo por arriba. La hicieron heredando de `Vector`, que es una lista. Y heredó **todo**:

```java
Stack<String> pila = new Stack<>();
pila.push("primero");
pila.add(0, "colado por debajo");
```

Compila y funciona. Una pila *tiene* una lista dentro; no *es* una lista. La documentación de Java recomienda usar otra cosa, pero la clase ya no se puede arreglar sin romper programas ajenos.

## Lo que cedes

Al componer escribes a mano los métodos que quieres ofrecer, como `tiene`. Es más código, y también es la ventaja: solo se puede hacer lo que tú has decidido.

Ante la duda, compón. Deshacer un dato es fácil; deshacer una herencia que usan diez clases, no.
