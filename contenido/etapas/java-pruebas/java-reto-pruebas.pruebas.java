import static org.junit.platform.engine.discovery.DiscoverySelectors.selectClass;

import java.math.BigDecimal;
import org.junit.platform.launcher.core.LauncherDiscoveryRequestBuilder;
import org.junit.platform.launcher.core.LauncherFactory;
import org.junit.platform.launcher.listeners.SummaryGeneratingListener;
import org.junit.platform.launcher.listeners.TestExecutionSummary;

class Prueba {
    private static final BigDecimal CINCO = new BigDecimal("5");
    private static final BigDecimal CINCUENTA = new BigDecimal("50");

    static void probar() {
        TestExecutionSummary correcto = pasar(total -> {
            if (total.signum() < 0) {
                throw new IllegalArgumentException("Un total no puede ser negativo");
            }
            return total.compareTo(CINCUENTA) >= 0 ? BigDecimal.ZERO : CINCO;
        });
        String primero = correcto.getFailures().stream().findFirst()
                .map(fallo -> fallo.getTestIdentifier().getDisplayName() + ": " + fallo.getException().getMessage()).orElse("ninguna");
        Comprobar.igual("con el envío correcto no falla ninguna prueba", "ninguna", primero);

        descubre("cobra 5 € siempre", total -> revisado(total) ? CINCO : null);
        descubre("no cobra nunca", total -> revisado(total) ? BigDecimal.ZERO : null);
        descubre("con 50 € justos todavía cobra", total -> revisado(total) && total.compareTo(CINCUENTA) > 0 ? BigDecimal.ZERO : CINCO);
        descubre("es gratis desde 49 €", total -> revisado(total) && total.compareTo(new BigDecimal("49")) >= 0 ? BigDecimal.ZERO : CINCO);
        descubre("acepta un total negativo", total -> total.compareTo(CINCUENTA) >= 0 ? BigDecimal.ZERO : CINCO);
        descubre("rechaza también el 0", total -> {
            if (total.signum() <= 0) {
                throw new IllegalArgumentException("Un total no puede ser cero");
            }
            return total.compareTo(CINCUENTA) >= 0 ? BigDecimal.ZERO : CINCO;
        });
    }

    private static boolean revisado(BigDecimal total) {
        if (total.signum() < 0) {
            throw new IllegalArgumentException("Un total no puede ser negativo");
        }
        return true;
    }

    private static void descubre(String fallo, Envio roto) {
        Comprobar.igual("tus pruebas descubren un envío que " + fallo, true, pasar(roto).getTotalFailureCount() > 0);
    }

    private static TestExecutionSummary pasar(Envio envio) {
        Taller.envio = envio;
        var resumen = new SummaryGeneratingListener();
        LauncherFactory.create().execute(LauncherDiscoveryRequestBuilder.request().selectors(selectClass(EnvioTest.class)).build(), resumen);
        return resumen.getSummary();
    }
}
