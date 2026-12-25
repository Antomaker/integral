`npm run build` convierte tu código en archivos que cualquier servidor web puede entregar: un `index.html` y unos `.js` en la carpeta `dist`. En producción no hay Vite ni proxy.

## Dos maneras de publicarlo

**Dentro de Spring Boot.** Copia lo que hay en `dist` a `src/main/resources/static` y empaqueta. Un solo `.jar` sirve la pantalla y la API:

```text
GET /               200  text/html
GET /api/productos  200  application/json
```

Es el mismo origen, así que no hay CORS.

**Por separado.** La pantalla en un servicio de archivos estáticos y la API en otro. Cada parte se publica a su ritmo, y vuelve a hacer falta CORS o un proxy delante.

## El 404 al recargar

Si tu aplicación usa direcciones como `/productos/1`, al navegar por dentro funcionan. Al recargar, el navegador se la pide al servidor, y Spring no tiene esa ruta: **404**. Hay que devolver `index.html` en las rutas que son de la pantalla. Las direcciones con almohadilla, `/#/productos/1`, no tienen el problema, porque esa parte no se envía al servidor.

## Lo que pones en la configuración se ve

```ts
import.meta.env.VITE_API
```

Vite copia **dentro del `.js`** el valor de las variables que empiezan por `VITE_`. Lo comprobamos: una clave puesta en `VITE_CLAVE` aparece tal cual en el archivo publicado, y otra sin ese prefijo no sale.

- Sirven para datos públicos, como la dirección de la API.
- Una clave secreta va en Spring, y React le pregunta a Spring.
- Se fijan **al construir**: cambiar la variable en el servidor después no hace nada.

**Qué cedes:** juntos es más simple, pero cambiar un texto obliga a publicar también la API. Separados ganas independencia y mantienes dos despliegues.

**En la entrevista:** «¿Dónde pones la clave de un servicio de pago en React?» «En ningún sitio: todo lo que llega al navegador es público. La usa el servidor».
