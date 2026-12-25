Si el cliente lleva sus propios datos, ¿qué le impide escribir `"rol": "ADMIN"`?

La tercera parte. La **firma** es un hash de las otras dos, mezclado con una **clave que solo tiene el servidor**:

```
firma = HMAC-SHA256(clave, cabecera + "." + datos)
```

Para comprobar un token, el servidor **vuelve a calcularla** y compara. Si alguien ha cambiado una letra, no coincide. Y sin la clave no se puede calcular la buena.

{{paso 3}}

## Comprobar, en orden

```java
String[] partes = token.split("\\.");
```

`split` corta un texto por un separador y da un **array**. El punto significa «cualquier letra» en ese lenguaje, y por eso se escribe `"\\."`: un punto de verdad.

Después:

1. ¿Hay tres partes? Un array dice cuántas tiene con `partes.length`.
2. ¿La firma es la que sale al calcularla **aquí**?
3. Solo entonces, abrir los datos y creerlos.

Abrir antes de comprobar es leer lo que ha escrito un desconocido.

## Dos trampas conocidas

**El algoritmo lo eliges tú.** La cabecera dice con qué se firmó. Hubo bibliotecas que hacían caso, y bastaba con escribir `"alg": "none"` para entrar sin firma. Tu servidor calcula siempre la suya y no le pregunta al token.

**Comparar sin dar pistas.** `equals` para en la primera letra distinta, así que tarda un poco más cuanto más te acercas, y eso se puede medir. `MessageDigest.isEqual` tarda lo mismo siempre.

## La clave

Larga, al azar, y **fuera del código**: en una variable de entorno o un gestor de secretos. Quien la tenga puede fabricar un token para cualquiera.

## Lo que cedes

Si la clave se filtra, hay que cambiarla, y en ese momento **todos** los tokens dejan de valer: todo el mundo vuelve a entrar. Molesta, y es exactamente lo que quieres.
