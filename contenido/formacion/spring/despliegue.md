Desplegar debería ser aburrido. Estas tres piezas lo consiguen.

## El esquema, con historial

`ddl-auto=update` deja que Hibernate cambie tus tablas según le parezca, sin control ni registro. En producción se usan **migraciones**: archivos SQL numerados que **Flyway** aplica en orden y apunta cuáles ya pasó.

```text
db/migration/
  V1__crear_usuarios.sql
  V2__pedidos.sql
```

```properties
spring.jpa.hibernate.ddl-auto=validate
```

Hibernate ya solo comprueba. El esquema es el mismo en todos los entornos y su historia está en git. Una migración aplicada **no se edita**: se escribe la siguiente.

## La misma caja en todas partes

Una imagen de **Docker** lleva la aplicación, su Java y lo que necesita del sistema. La plataforma solo la ejecuta: por eso corre igual en un proveedor que en otro.

```dockerfile
FROM eclipse-temurin:25-jre
COPY target/tienda.jar /tienda.jar
USER 1000
ENTRYPOINT ["java", "-jar", "/tienda.jar"]
```

## Un portero que no se cansa

La **integración continua** pasa las pruebas con cada cambio. Si tres fallan, **no se despliega**. No depende de que alguien se acuerde.

**Qué cedes:** tiempo de montaje y minutos en cada cambio. Y volver atrás con el código es fácil, pero con el esquema no: si una migración borra una columna, los datos no vuelven. Primero se deja de usar; se borra más tarde.
