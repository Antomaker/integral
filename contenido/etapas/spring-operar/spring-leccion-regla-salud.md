Un encargo parecido al tuyo, de principio a fin. Un cajero automático.

> `GET /cajero/listo` revisa sus aparatos. Contesta `200` si puede dar dinero y `503` si no, y siempre dice cuáles fallan. Sin la impresora de recibos puede seguir. Sin el dispensador, no. Un aparato desconectado **lanza una excepción** al preguntarle.

Cada `Aparato` tiene `nombre()`, `necesario()` y `funciona()`.

## Paso 1. Dos resultados, no uno

Hay que devolver **quiénes fallan** y **si está listo**. No es lo mismo: puede fallar la impresora y estar listo. Dos variables:

```java
List<String> fallan = new ArrayList<>();
boolean listo = true;
```

## Paso 2. Recorrerlos todos

```java
for (Aparato aparato : aparatos) {
    if (!funciona(aparato)) {
        fallan.add(aparato.nombre());
        if (aparato.necesario()) {
            listo = false;
        }
    }
}
```

No se sale en el primero que falla: quien lo lea quiere la lista completa. Y `listo` solo baja. Si lo asignaras en cada vuelta, el último aparato borraría lo que dijo el primero.

## Paso 3. El que lanza una excepción

Si el dispensador está desconectado, `aparato.funciona()` no devuelve `false`: **salta**. Sin nada que la recoja, el cajero contesta `500`, y nadie sabe cuál ha sido.

Se recoge con `try` y `catch`, que ya conoces, en un método aparte:

```java
private boolean funciona(Aparato aparato) {
    try {
        return aparato.funciona();
    } catch (RuntimeException e) {
        return false;
    }
}
```

Aquí sí sabes qué hacer con ella: **convertirla en una respuesta**. Ese aparato no funciona.

## Paso 4. El código

Con `ResponseEntity` se elige el número:

```java
return ResponseEntity.status(listo ? 200 : 503).body(new Informe(listo, fallan));
```

`listo ? 200 : 503` es un `if` en una línea: si es verdadero, lo primero; si no, lo segundo.

## Paso 5. ¿Y si preguntan si está vivo?

Contesta que sí, y nada más. Si ha podido contestar, lo está.

```java
@GetMapping("/vivo")
public ResponseEntity<String> vivo() {
    return ResponseEntity.ok("vivo");
}
```
