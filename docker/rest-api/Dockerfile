# Dockerfile pour l'API REST de réservation d'hôtel
# Étude de cas : Analyse Scalabilité/Performance des APIs Modernes

# Étape 1: Build avec Maven
FROM maven:3.9.4-openjdk-17-slim AS build

WORKDIR /app

# Copier les fichiers de configuration Maven
COPY pom.xml .
COPY src ./src

# Télécharger les dépendances et compiler l'application
RUN mvn clean package -DskipTests

# Étape 2: Runtime avec OpenJDK
FROM openjdk:17-jre-slim

# Installation des utilitaires pour le monitoring
RUN apt-get update && apt-get install -y \
    curl \
    jq \
    && rm -rf /var/lib/apt/lists/*

# Création de l'utilisateur de l'application
RUN groupadd -r appuser && useradd -r -g appuser appuser

# Configuration du répertoire de travail
WORKDIR /app

# Copier le JAR de l'étape de build
COPY --from=build /app/target/*.jar app.jar

# Créer les répertoires nécessaires
RUN mkdir -p /app/logs /app/config && \
    chown -R appuser:appuser /app

# Variables d'environnement
ENV JAVA_OPTS="-Xms512m -Xmx2g -XX:+UseG1GC -XX:+UseStringDeduplication"
ENV SPRING_PROFILES_ACTIVE=prod
ENV SERVER_PORT=8080

# Ports exposés
EXPOSE 8080 8081

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
    CMD curl -f http://localhost:8080/actuator/health || exit 1

# Changer vers l'utilisateur non-root
USER appuser

# Commande de démarrage
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -Djava.security.egd=file:/dev/./urandom -jar app.jar"]

# Labels pour l'orchestration
LABEL maintainer="Étude de Cas Performance APIs"
LABEL version="1.0.0"
LABEL description="API REST pour la gestion des réservations d'hôtel"
LABEL performance.test="true"
