Una **copia de seguridad** es una foto de la base guardada en otro sitio. En PostgreSQL la hace un programa:

```bash
pg_dump --format=custom tienda > tienda.dump
```

Y la recupera otro, sobre una base vacía:

```bash
pg_restore --dbname=tienda_nueva tienda.dump
```

Se programa cada noche y se guarda **lejos**: en el mismo disco no sirve de nada.

{{paso 1}}

## Lo que cubre y lo que no

- **RPO**: lo que haya pasado desde la última foto. Con una cada noche, hasta un día de pedidos.
- **RTO**: conseguir un servidor, copiar el archivo y restaurar. Con muchos datos, horas.

Pero es lo único que te salva de un `delete` sin `where`, de un fallo tuyo que estropea precios o de alguien que cifra tus datos y pide dinero. Por eso se guardan **varias**, no solo la última: puedes tardar días en darte cuenta.

## Una copia que nadie ha restaurado no es una copia

Los fallos típicos no dan la cara hasta el día malo: el archivo estaba vacío, faltaba una base o nadie sabía la contraseña. Se **prueba a restaurar** cada cierto tiempo y se cronometra. Ese tiempo es tu RTO de verdad; lo demás es un deseo.

## Lo que cedes

Es barata y sencilla, a cambio de perder las últimas horas y tardar en volver. Para la web de un taller de barrio puede ser suficiente. Para una tienda con pedidos cada minuto, no.
