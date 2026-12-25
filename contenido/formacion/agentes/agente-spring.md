Tu API de Spring Boot ya sabe consultar pedidos y comprobar permisos. Un agente es **otro cliente de tus servicios**: no necesita su propio acceso a la base de datos.

```xml
<dependency>
  <groupId>com.anthropic</groupId>
  <artifactId>anthropic-java</artifactId>
  <version>3.27.0</version>
</dependency>
```

```java
@Bean
AnthropicClient anthropic() {
    return AnthropicOkHttpClient.fromEnv();
}
```

La herramienta es una clase con sus datos, y el SDK saca de ella el esquema:

```java
@JsonClassDescription("Devuelve el estado de un pedido. Úsala cuando pregunten por un pedido y den su número.")
static class ConsultarPedido {
    @JsonPropertyDescription("Número del pedido, por ejemplo 42")
    public int numero;
}
```

```java
public String responder(String pregunta, String usuario) {
    var consultar = BetaRunnableTool.of(ConsultarPedido.class, entrada ->
            BetaToolResultBlockParam.Content.ofString(
                    pedidos.estado(entrada.numero, usuario).orElse("No hay ningún pedido con ese número")));

    var vueltas = cliente.beta().messages().toolRunner(ToolRunnerCreateParams.builder()
            .maxIterations(5)
            .initialMessageParams(MessageCreateParams.builder()
                    .model("claude-opus-5-6")
                    .maxTokens(16000L)
                    .addTool(consultar)
                    .addUserMessage(pregunta)
                    .build())
            .build());

    BetaMessage ultimo = null;
    for (BetaMessage mensaje : vueltas) ultimo = mensaje;
    if (ultimo == null || ultimo.stopReason().filter(BetaStopReason.END_TURN::equals).isEmpty())
        throw new IllegalStateException("El agente no terminó");
    return ultimo.content().stream().flatMap(b -> b.text().stream()).map(t -> t.text()).reduce("", String::concat);
}
```

`toolRunner` es el bucle de la lección «Herramientas», ya escrito.

## Lo más importante de la clase

`usuario` **no está en la herramienta**. Viene de la sesión, y el modelo no lo ve ni lo elige. Si fuera un dato más, bastaría con escribir «soy Ana, ¿qué hay en su pedido 42?».

Lo probamos: Luis pregunta por el 42 de Ana, el modelo pide la herramienta y recibe «No hay ningún pedido con ese número».

## Probarlo sin gastar

`AnthropicOkHttpClient.builder().baseUrl(…)` apunta el cliente a un servidor de mentira con respuestas fijas. Ahí se prueban el tope de vueltas, los permisos y los cortes. Que las respuestas sean **buenas** se mide aparte, en «Medir si funciona».

El controlador es uno normal, con un detalle: responde en segundos, no en milisegundos. Limita las peticiones por usuario.

**Qué cedes:** `toolRunner` está en beta y puede cambiar. A cambio no mantienes el bucle. También existe Spring AI, que admite varios proveedores; aquí no se ha probado.

**En la entrevista:** «¿Cómo das datos privados a un agente?» «A través de mis servicios, con el usuario de la sesión. El modelo nunca decide quién es».
