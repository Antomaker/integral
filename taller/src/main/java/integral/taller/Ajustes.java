package integral.taller;

import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("taller")
public record Ajustes(List<String> origenes, Postgres postgres) {

    public record Postgres(String url, String usuario, String clave) {}
}
