Las ofertas piden «CI/CD» y nombran Jenkins, GitLab CI o GitHub Actions. Las ideas son las mismas. Cambian los nombres.

| En Actions | En GitLab CI | En Jenkins |
|---|---|---|
| un archivo por flujo | `.gitlab-ci.yml` | `Jenkinsfile` |
| *runner* | *runner* | agente |
| trabajos con `needs` | etapas | etapas |
| `run` | `script` | `sh` |
| acciones | `include` | extensiones |
| lo mantiene GitHub | GitLab, o tú | **tú** |

## GitLab

```yaml
stages: [probar, publicar]

pruebas:
  stage: probar
  image: maven:3-eclipse-temurin-25
  script:
    - mvn -B verify

produccion:
  stage: publicar
  script:
    - ./publicar.sh
  when: manual
```

Los trabajos de una etapa van a la vez, y la etapa siguiente espera. `when: manual` es el botón de publicar.

## Jenkins

```groovy
pipeline {
  agent any
  stages {
    stage('Probar') {
      steps { sh './mvnw -B verify' }
    }
    stage('Publicar') {
      when { branch 'main' }
      steps { sh './publicar.sh' }
    }
  }
}
```

Aquí las etapas van en orden. Jenkins se instala en un servidor propio: el código no sale de la empresa, y alguien tiene que actualizarlo.

(Los dos ejemplos siguen su documentación. No se han ejecutado aquí.)

## Lo que se traslada

Si tus flujos llaman a **una orden tuya**, cambiar de herramienta es reescribir pocas líneas. En este repositorio, el flujo llama a `node herramientas/calidad.mjs web`. Los controles viven en ese archivo, no en GitHub.

**Qué cedes:** ser independiente de la herramienta renuncia a parte de lo suyo, como ver cada control por separado en la pantalla.

**En la entrevista:** «No he usado Jenkins» es una buena respuesta si sigue con «he montado esto en Actions, y en Jenkins sería así».
