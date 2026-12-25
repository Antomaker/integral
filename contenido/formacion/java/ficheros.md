Para leer y escribir texto hoy se usan `Path` (dónde está) y `Files` (qué hago con él).

```java
Path nota = Path.of("nota.txt");
Files.writeString(nota, "uno\ndos\n");
List<String> lineas = Files.readAllLines(nota);
System.out.println(lineas);          // [uno, dos]
```

Casi todo aquí puede lanzar `IOException`: el disco se llena, el archivo no está.

## Archivos grandes: línea a línea

`readAllLines` lo carga entero en memoria. Para uno grande, `BufferedReader`, y siempre dentro de **try-with-resources**:

```java
try (BufferedReader lector = Files.newBufferedReader(nota)) {
    String linea;
    while ((linea = lector.readLine()) != null) {
        System.out.println(linea);
    }
}
```

Al salir del bloque se cierra solo, aunque haya una excepción. Vale para todo lo que sea `AutoCloseable`.

## La API clásica, para reconocerla

- `FileInputStream` lee **bytes** (una imagen); `FileReader` lee **caracteres** (un texto).
- `new FileWriter(archivo, true)` **añade** al final. Sin el `true`, borra lo que había.
- `Files.walk(ruta)` recorre una carpeta con todo lo que cuelga de ella.
- `FileChannel` mueve bloques grandes con *buffers*.

## Guardar objetos

Con `implements Serializable`, `ObjectOutputStream` escribe el objeto entero. Un campo `transient` **no** se guarda. `serialVersionUID` identifica la versión: si cambia, Java se niega a leer lo antiguo.

**Qué cedes:** la serialización de Java es cómoda, pero ata el archivo a tus clases y es peligroso leer datos de fuera con ella. Para intercambiar, JSON.
