import static org.junit.platform.engine.discovery.DiscoverySelectors.selectClass;

import java.math.BigDecimal;
import org.junit.platform.launcher.core.LauncherDiscoveryRequestBuilder;
import org.junit.platform.launcher.core.LauncherFactory;
import org.junit.platform.launcher.listeners.SummaryGeneratingListener;
import org.junit.platform.launcher.listeners.TestExecutionSummary;

class Prueba {
    private static final String GRACIAS = "Gracias por tu compra";

    static void probar() {
        TestExecutionSummary correcto = pasar((banco, correo) -> (cliente, total) -> {
            if (!banco.cobrar(cliente, total)) {
                return false;
            }
            correo.enviar(cliente, GRACIAS);
            return true;
        });
        String primero = correcto.getFailures().stream().findFirst()
                .map(fallo -> fallo.getTestIdentifier().getDisplayName() + ": " + fallo.getException().getMessage()).orElse("ninguna");
        Comprobar.igual("con el confirmador correcto no falla ninguna prueba", "ninguna", primero);

        descubre("confirma aunque el banco rechace", (banco, correo) -> (cliente, total) -> {
            if (banco.cobrar(cliente, total)) {
                correo.enviar(cliente, GRACIAS);
            }
            return true;
        });
        descubre("no confirma nunca", (banco, correo) -> (cliente, total) -> {
            if (banco.cobrar(cliente, total)) {
                correo.enviar(cliente, GRACIAS);
            }
            return false;
        });
        descubre("se olvida del correo", (banco, correo) -> banco::cobrar);
        descubre("da las gracias aunque el banco rechace", (banco, correo) -> (cliente, total) -> {
            correo.enviar(cliente, GRACIAS);
            return banco.cobrar(cliente, total);
        });
        descubre("cobra dos veces", (banco, correo) -> (cliente, total) -> {
            boolean cobrado = banco.cobrar(cliente, total) && banco.cobrar(cliente, total);
            if (cobrado) {
                correo.enviar(cliente, GRACIAS);
            }
            return cobrado;
        });
        descubre("cobra un euro de más", (banco, correo) -> (cliente, total) -> {
            boolean cobrado = banco.cobrar(cliente, total.add(BigDecimal.ONE));
            if (cobrado) {
                correo.enviar(cliente, GRACIAS);
            }
            return cobrado;
        });
        descubre("avisa a otra persona", (banco, correo) -> (cliente, total) -> {
            boolean cobrado = banco.cobrar(cliente, total);
            if (cobrado) {
                correo.enviar("tienda", GRACIAS);
            }
            return cobrado;
        });
    }

    private static void descubre(String fallo, Taller roto) {
        Comprobar.igual("tus pruebas descubren un confirmador que " + fallo, true, pasar(roto).getTotalFailureCount() > 0);
    }

    private static TestExecutionSummary pasar(Taller taller) {
        ConfirmadorTest.taller = taller;
        var resumen = new SummaryGeneratingListener();
        LauncherFactory.create().execute(LauncherDiscoveryRequestBuilder.request().selectors(selectClass(ConfirmadorTest.class)).build(), resumen);
        return resumen.getSummary();
    }
}
