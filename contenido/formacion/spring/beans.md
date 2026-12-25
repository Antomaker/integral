Un **bean** es un objeto que crea y guarda Spring. Para que lo haga, basta anotar la clase:

```java
@Service                       // también @Component, @Repository, @RestController
class ServicioPrecios {

    @PostConstruct
    void preparar() { /* ya tengo todas mis dependencias */ }
}
```

Si la clase no es tuya y no puedes anotarla, se fabrica con `@Bean` dentro de una clase `@Configuration`.

Spring busca desde el paquete de tu clase principal **hacia abajo**. Si un bean «no existe», mira primero si está en otro paquete.

## Uno para todos

Por defecto, cada bean es un **singleton**: una sola instancia que atiende a todos a la vez. Por eso no debe guardar datos de un usuario:

```java
@Service
class Carrito {
    private List<String> productos = new ArrayList<>();   // MAL: lo comparten todos los clientes
}
```

Dos peticiones simultáneas se pisarían. Lo de cada usuario va en la base de datos, en la sesión o en los parámetros.

## Su vida

Se crea → se inyectan sus dependencias → `@PostConstruct` → se usa → `@PreDestroy` al cerrar.

Los singletons se crean **al arrancar**, no al primer uso. Si falta algo en la configuración, te enteras en ese momento y no con el primer cliente.

**Qué cedes:** arranque más lento y memoria ocupada por piezas que quizá nadie use hoy.
