# Dentro de la imagen y no en un volumen: leídas desde Windows, Hibernate tardaba 5 s en arrancar; así, 2.
FROM eclipse-temurin:25-jdk-alpine
COPY bibliotecas /bibliotecas
# Guarda las clases de las bibliotecas ya preparadas: un reto con Spring baja de 4,2 s a 1,8. La caché solo vale con
# las mismas opciones de Java y las mismas bibliotecas al principio del classpath que usa EjecutorJava.
COPY Calentar.java /tmp/
RUN cd /tmp \
 && javac -parameters -cp '/bibliotecas/*' -d clases Calentar.java \
 && jar cf /bibliotecas/calentar.jar -C clases . \
 && java -XX:TieredStopAtLevel=1 -XX:+UseSerialGC -Xmx128m -XX:AOTCacheOutput=/bibliotecas.aot -cp '/bibliotecas/*' calentar.Calentar \
 && rm -r /tmp/*
