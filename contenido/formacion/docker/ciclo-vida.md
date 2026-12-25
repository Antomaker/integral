Un contenedor vive **lo que vive su proceso principal**. Si el proceso termina, el contenedor se detiene, aunque lo arrancaras en segundo plano.

```bash
docker run -d --name web -p 8080:8080 tienda:1.0   # crea y arranca
docker stop web     # lo detiene; sigue existiendo
docker start web    # el mismo contenedor, con sus archivos
docker rm web       # lo elimina, con lo que escribió dentro
```

`run` siempre crea uno nuevo. `start` retoma uno que ya existe. Y `docker ps` solo enseña los que corren: para ver los detenidos, `docker ps -a`.

## Parar bien

`docker stop` envía **SIGTERM**, espera 10 segundos y, si el proceso no se va, manda **SIGKILL**. `docker kill` va directo a lo segundo.

Una aplicación que atiende SIGTERM termina lo que tenía a medias. Si tu contenedor tarda siempre 10 segundos en parar, es que nadie está escuchando la señal.

## Entrar a mirar

```bash
docker exec -it web sh    # otro proceso dentro; al salir, web sigue
```

`exec` abre un proceso nuevo. `attach` se engancha al principal, y ahí un Ctrl+C puede detener el contenedor.

**Qué cedes:** lo que se escribe dentro de un contenedor se va con él. Es una ventaja, porque se puede tirar y recrear sin miedo, pero obliga a guardar los datos fuera.

**En la entrevista:** «Arrancas un contenedor y se detiene al momento. ¿Por qué?» Porque su proceso principal terminó: o falló, y lo dicen los registros, o era una orden que acaba, o se lanzó en segundo plano dentro del contenedor.
