package calentar;

import jakarta.persistence.*;
import java.util.logging.LogManager;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.support.JpaRepositoryFactoryBean;
import org.springframework.data.repository.query.Param;
import org.springframework.orm.jpa.JpaTransactionManager;
import org.springframework.transaction.annotation.EnableTransactionManagement;
import org.springframework.transaction.annotation.Transactional;

/** Usa una vez las bibliotecas para que Java guarde sus clases ya preparadas en la imagen. No es un reto. */
public class Calentar {

    public static void main(String[] args) {
        LogManager.getLogManager().reset();
        try (var spring = new AnnotationConfigApplicationContext(Montaje.class, Servicio.class)) {
            spring.getBean(Servicio.class).usar();
        }
    }

    interface Cosas extends JpaRepository<Cosa, Long> {
        @Modifying
        @Query("update Cosa c set c.cuantas = c.cuantas - :n where c.id = :id and c.cuantas >= :n")
        int restar(@Param("id") Long id, @Param("n") int n);
    }

    static class Servicio {
        private final Cosas cosas;

        Servicio(Cosas cosas) {
            this.cosas = cosas;
        }

        @Transactional
        public void usar() {
            Cosa cosa = cosas.save(new Cosa());
            cosas.restar(cosa.id, 1);
            cosas.findById(cosa.id).orElseThrow();
            cosas.findAll();
        }
    }

    @Configuration
    @EnableTransactionManagement
    static class Montaje {
        @Bean
        EntityManagerFactory entityManagerFactory() {
            return new PersistenceConfiguration("calentar").managedClass(Cosa.class)
                    .property("jakarta.persistence.jdbc.url", "jdbc:h2:mem:calentar;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE")
                    .property("jakarta.persistence.schema-generation.database.action", "create")
                    .createEntityManagerFactory();
        }

        @Bean
        JpaTransactionManager transactionManager(EntityManagerFactory fabrica) {
            return new JpaTransactionManager(fabrica);
        }

        @Bean
        JpaRepositoryFactoryBean<Cosas, Cosa, Long> cosas() {
            return new JpaRepositoryFactoryBean<>(Cosas.class);
        }
    }
}

@Entity
class Cosa {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
    int cuantas = 1;
    @ManyToOne(fetch = FetchType.LAZY) Cosa otra;
}
