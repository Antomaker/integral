`Confirmador` cobra en el banco y manda un correo. ¿Cómo lo pruebas? Si usas los de verdad, cada prueba cobra dinero, tarda y falla cuando el banco no responde.

Pero `Confirmador` no crea el banco: lo **recibe** por el constructor, y solo conoce su interfaz. Puedes darle otro. Para esto, sobre todo, se aprendió a recibir.

El que se pone en su lugar se llama **doble**.

{{paso 4}}

## A mano

El banco tiene un solo método, así que cabe en una lambda:

```java
Banco siempreAcepta = (cliente, total) -> true;
```

Y para saber si se ha llamado al correo, uno que **apunta**:

```java
List<String> enviados = new ArrayList<>();
Correo correo = (cliente, texto) -> enviados.add(cliente);

new Confirmador(siempreAcepta, correo).confirmar("ana", TREINTA);

assertThat(enviados).containsExactly("ana");
```

## Con Mockito

Es una biblioteca que los fabrica:

```java
Banco banco = mock(Banco.class);
Correo correo = mock(Correo.class);
```

Hacen dos cosas. La primera, **contestar lo que les digas**:

```java
when(banco.cobrar(any(), any())).thenReturn(true);
```

`any()` es «lo que sea». Si no les dices nada, contestan `false`, `0` o `null`.

La segunda, **recordar cómo los han llamado**:

```java
verify(correo).enviar(eq("ana"), anyString());   // una vez, a Ana, con algún texto
verify(banco, times(1)).cobrar("ana", TREINTA);  // exactamente así
verify(correo, never()).enviar(any(), any());    // nunca
```

Si un dato va con `any()` o `anyString()`, los demás no pueden ir sueltos: se envuelven en `eq(…)`.

## Qué no se dobla

- **Lo que estás probando.** Pasa más de lo que parece.
- **Los datos.** Un `record` se crea y ya está.
- **Todo.** Si para probar una clase hacen falta ocho dobles, la clase hace demasiado.

## Lo que cedes

El doble hace lo que **tú crees** que hace el banco. Si el de verdad lanza una excepción en vez de devolver `false`, tus pruebas seguirán en verde. Hace falta alguna, pocas, con el de verdad.
