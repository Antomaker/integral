package integral.taller.ejecucion;

import integral.taller.Ajustes;
import integral.taller.veredicto.Comparador;
import integral.taller.veredicto.Resultado;
import integral.taller.veredicto.Veredicto;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.ResultSetMetaData;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.UUID;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.node.ArrayNode;

/** Ejecuta el código en un esquema nuevo de PostgreSQL, que se borra al terminar. */
@Component
public class EjecutorSql {

    private static final String CONSULTA_CANCELADA = "57014";

    private final Ajustes.Postgres ajustes;
    private final JsonMapper json;

    public EjecutorSql(Ajustes ajustes, JsonMapper json) {
        this.ajustes = ajustes.postgres();
        this.json = json;
    }

    public Veredicto evaluar(String codigo, String comprobacion, JsonNode esperado) {
        String esquema = "r_" + UUID.randomUUID().toString().replace("-", "");
        try (Connection conexion = DriverManager.getConnection(ajustes.url(), ajustes.usuario(), ajustes.clave());
                Statement sentencia = conexion.createStatement()) {
            sentencia.execute("create schema " + esquema + "; set search_path to " + esquema);
            try {
                return intentar(sentencia, codigo, comprobacion, esperado);
            } finally {
                sentencia.execute("rollback; drop schema " + esquema + " cascade");
            }
        } catch (SQLException e) {
            throw new TallerNoDisponible("PostgreSQL no está disponible: " + e.getMessage(), e);
        }
    }

    private Veredicto intentar(Statement sentencia, String codigo, String comprobacion, JsonNode esperado) {
        try {
            sentencia.execute(codigo);
        } catch (SQLException e) {
            return error(Resultado.NO_EJECUTA, e);
        }
        try {
            return Comparador.comparar(esperado, ultimasFilas(sentencia, comprobacion));
        } catch (SQLException e) {
            return error(Resultado.FALLO, e);
        }
    }

    private static Veredicto error(Resultado resultado, SQLException e) {
        return CONSULTA_CANCELADA.equals(e.getSQLState())
                ? new Veredicto(Resultado.TIEMPO, "La consulta no terminó en 3 segundos.")
                : new Veredicto(resultado, e.getMessage());
    }

    private JsonNode ultimasFilas(Statement sentencia, String sql) throws SQLException {
        ArrayNode filas = json.createArrayNode();
        boolean hayFilas = sentencia.execute(sql);
        while (hayFilas || sentencia.getUpdateCount() != -1) {
            if (hayFilas) {
                filas = leer(sentencia.getResultSet());
            }
            hayFilas = sentencia.getMoreResults();
        }
        return filas;
    }

    private ArrayNode leer(ResultSet resultado) throws SQLException {
        ArrayNode filas = json.createArrayNode();
        ResultSetMetaData columnas = resultado.getMetaData();
        while (resultado.next()) {
            var fila = filas.addObject();
            for (int i = 1; i <= columnas.getColumnCount(); i++) {
                fila.set(columnas.getColumnLabel(i), json.valueToTree(resultado.getObject(i)));
            }
        }
        return filas;
    }
}
