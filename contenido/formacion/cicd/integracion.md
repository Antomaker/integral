Dos personas trabajan un mes por separado y juntan su código el último día. Nada encaja. La **integración continua** (CI) evita ese día: se junta poco y a menudo, y una máquina comprueba cada cambio.

## Las tres letras

| | Qué hace una máquina | Quién decide publicar |
|---|---|---|
| **Integración continua** | compila y prueba cada cambio | no publica |
| **Entrega continua** | además, lo deja listo para publicar | una persona pulsa el botón |
| **Despliegue continuo** | además, lo publica | nadie: si pasa, sale |

«CD» se usa para las dos últimas. Si te preguntan, di cuál de las dos.

## Un caso real: esta aplicación

El código de Integral está en GitHub. Con cada cambio:

1. Un trabajo prueba la web: unos 3 minutos.
2. Otro prueba el servidor contra bases de datos reales: 2 minutos y medio.
3. Si los dos pasan, el cambio puede entrar en `main`.
4. Al entrar, se compila la demo y se publica: medio minuto.

Los pasos 1 a 3 son integración. El 4 es despliegue continuo: nadie lo aprueba.

## Por qué no basta con probar en tu equipo

Tu equipo tiene cosas instaladas que el repositorio no nombra. La máquina de CI empieza **vacía** cada vez. Si allí funciona, funciona para quien lo clone.

**Qué cedes:** minutos en cada cambio, y alguien que cuide las pruebas. Una CI sin buenas pruebas solo demuestra que el código compila.

**En la entrevista:** «¿Qué diferencia hay entre entrega y despliegue continuos?» Quién da el último paso: una persona o nadie.
