import static org.junit.platform.engine.discovery.DiscoverySelectors.selectClass;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;
import java.net.URI;
import java.util.logging.LogManager;
import org.junit.platform.launcher.core.LauncherDiscoveryRequestBuilder;
import org.junit.platform.launcher.core.LauncherFactory;
import org.junit.platform.launcher.listeners.SummaryGeneratingListener;
import org.junit.platform.launcher.listeners.TestExecutionSummary;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

class Prueba {
    record Visto(Long id, String nombre, BigDecimal precio) {}
    record ConCoste(Long id, String nombre, BigDecimal precio, BigDecimal coste) {}
    record Nuevo(@NotBlank String nombre, @Positive BigDecimal precio) {}

    static void probar() {
        LogManager.getLogManager().reset(); // los registros de Spring taparían el resultado
        TestExecutionSummary correcto = pasar(new Correcto());
        String primero = correcto.getFailures().stream().findFirst()
                .map(fallo -> fallo.getTestIdentifier().getDisplayName() + ": " + fallo.getException().getMessage()).orElse("ninguna");
        Comprobar.igual("con el controlador correcto no falla ninguna prueba", "ninguna", primero);

        descubre("devuelve otro producto", new Correcto() {
            @Override Object ver(Long id) { return new Visto(id, "Plato", new BigDecimal("12")); }
        });
        descubre("enseña lo que le cuesta a la tienda", new Correcto() {
            @Override Object ver(Long id) { return new ConCoste(id, "Taza", new BigDecimal("20"), new BigDecimal("7")); }
        });
        descubre("contesta 200 y vacío si no existe", new Correcto() {
            @Override ResponseEntity<Object> noEsta() { return ResponseEntity.ok().build(); }
        });
        descubre("contesta 200 al crear", new Correcto() {
            @Override ResponseEntity<Object> creado(Visto nuevo) { return ResponseEntity.ok().location(URI.create("/productos/3")).body(nuevo); }
        });
        descubre("crea sin decir la dirección", new Correcto() {
            @Override ResponseEntity<Object> creado(Visto nuevo) { return ResponseEntity.status(201).body(nuevo); }
        });
        descubre("acepta precios negativos", new SinValidar());
    }

    private static void descubre(String fallo, Object roto) {
        Comprobar.igual("tus pruebas descubren un controlador que " + fallo, true, pasar(roto).getTotalFailureCount() > 0);
    }

    private static TestExecutionSummary pasar(Object controlador) {
        Taller.controlador = controlador;
        var resumen = new SummaryGeneratingListener();
        LauncherFactory.create().execute(LauncherDiscoveryRequestBuilder.request().selectors(selectClass(ProductosApiTest.class)).build(), resumen);
        return resumen.getSummary();
    }

    static class Base {
        @GetMapping("/{id}")
        public ResponseEntity<Object> uno(@PathVariable Long id) {
            return id == 1 ? ResponseEntity.ok(ver(id)) : noEsta();
        }

        Object ver(Long id) { return new Visto(id, "Taza", new BigDecimal("20")); }
        ResponseEntity<Object> noEsta() { return ResponseEntity.notFound().build(); }
        ResponseEntity<Object> creado(Visto nuevo) { return ResponseEntity.created(URI.create("/productos/3")).body(nuevo); }
    }

    @RestController
    @RequestMapping("/productos")
    static class Correcto extends Base {
        @PostMapping
        public ResponseEntity<Object> crear(@Valid @RequestBody Nuevo nuevo) { return creado(new Visto(3L, nuevo.nombre(), nuevo.precio())); }
    }

    @RestController
    @RequestMapping("/productos")
    static class SinValidar extends Base {
        @PostMapping
        public ResponseEntity<Object> crear(@RequestBody Nuevo nuevo) { return creado(new Visto(3L, nuevo.nombre(), nuevo.precio())); }
    }
}
