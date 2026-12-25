Un buscador de clientes por nombre:

```java
String sql = "select * from clientes where nombre = '" + nombre + "'";
```

Alguien escribe en la casilla `' or '1'='1`. La base recibe esto:

```sql
select * from clientes where nombre = '' or '1'='1'
```

Y devuelve **todos los clientes**. No ha roto nada: ha hecho lo que le pidieron. El texto de un desconocido se ha convertido en parte de la orden.

Se llama **inyección SQL**.

{{paso 4}}

## Por dos caminos

El arreglo no es buscar comillas en el texto. Siempre hay otra forma de escribirlo, y además O'Brien es un apellido.

Es mandar la orden y los datos **por separado**:

```java
PreparedStatement consulta = conexion.prepareStatement("select * from clientes where nombre = ?");
consulta.setString(1, nombre);
```

La base entiende la orden **antes** de ver el dato. Cuando llega, ya solo puede ser un nombre. Con `' or '1'='1` busca a alguien que se llame así, y no hay nadie.

## ¿Y en Spring Data?

Lo hace por ti: `findByNombre(nombre)` y `@Query("… where c.nombre = :nombre")` mandan el dato aparte. Vuelves a estar en peligro si construyes el texto de la consulta tú mismo, sumando trozos.

En MongoDB pasa algo parecido: si metes en el filtro un objeto que viene de fuera, `{ "$ne": null }` significa «cualquiera».

## Lo que no se puede separar

Un parámetro sustituye a un **valor**, no a un nombre de tabla ni de columna. Si el cliente elige por qué ordenar, no pegues su texto: compáralo con una lista tuya de columnas permitidas.

## Lo que cedes

Nada que valga la pena. Es de las pocas veces que lo seguro es también más claro.
