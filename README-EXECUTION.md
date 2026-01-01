# Guide d'Exécution - Étude de Cas Performance APIs

Ce guide explique comment exécuter l'étude de cas complète sur l'analyse comparative des APIs modernes.

## Prérequis

### Logiciels Requis
- **Docker & Docker Compose** (v20.10+)
- **Java 17+** (pour développement local)
- **Node.js 18+** (pour GraphQL et Frontend)
- **Maven 3.9+** (pour builds Java)
- **Git** (pour versionnement)

### Matériel Recommandé
- **CPU**: 8+ coeurs pour les tests de charge
- **RAM**: 16GB+ minimum, 32GB+ recommandé
- **Stockage**: 50GB+ d'espace libre
- **Réseau**: Connexion stable pour les tests distribués

## Architecture de Déploiement

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend    │    │   API REST     │    │   API SOAP     │
│   (React)     │◄──►│  (Spring Boot) │◄──►│  (Apache CXF)   │
│   Port: 3000  │    │   Port: 8080   │    │   Port: 8081   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │                        │
                                ▼                        ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   API GraphQL  │    │   API gRPC      │    │   Base de      │
│ (Apollo Server) │    │   (Java)        │    │   Données       │
│   Port: 4000  │◄──►│   Port: 50051   │◄──►│   MySQL 8.0     │
└─────────────────┘    └─────────────────┘    │   Port: 3306   │
                                │                        └─────────────────┘
                                ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Prometheus   │    │     Grafana     │    │     Jaeger      │
│  (Métriques)   │◄──►│ (Visualisation) │◄──►│  (Tracing)     │
│   Port: 9090  │    │   Port: 3001    │    │   Port: 16686   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Démarrage Rapide

### 1. Cloner le Projet
```bash
git clone <repository-url>
cd "Étude de Cas  Analyse ScalabilitéPerformance des APIs Modernes à travers un Cas Réel de Gestion d'Hôtel"
```

### 2. Démarrer l'Infrastructure Complète
```bash
# Démarrer tous les services
docker-compose --profile testing up -d

# Vérifier l'état des services
docker-compose ps

# Voir les logs
docker-compose logs -f
```

### 3. Accéder aux Services
- **Frontend React**: http://localhost:3000
- **API REST**: http://localhost:8080
- **API SOAP**: http://localhost:8081/hotel-reservation?wsdl
- **API GraphQL**: http://localhost:4000/graphql
- **Grafana**: http://localhost:3001 (admin/admin)
- **Prometheus**: http://localhost:9090
- **Jaeger**: http://localhost:16686

## Tests de Charge

### 1. Tests JMeter
```bash
# Lancer les tests JMeter
docker-compose --profile testing run --rm jmeter-master

# Ou utiliser l'interface JMeter locale
jmeter -n -t tests/jmeter/HotelReservationREST.jmx -l results/jmeter-results.jtl
```

### 2. Tests k6
```bash
# Lancer les tests k6
docker-compose --profile testing run --rm k6

# Ou utiliser k6 localement
cd tests/k6
k6 run --vus 100 --duration 5m hotel-reservation-rest-test.js
```

### 3. Tests Locust
```bash
# Installer Locust localement
pip install locust

# Lancer les tests
cd tests/locust
locust -f locustfile.py --host http://localhost:8080
# Accéder à http://localhost:8089 pour l'interface web
```

## Configuration des Tests

### Variables d'Environnement
```bash
# Configuration de la base de données
export DB_URL=jdbc:mysql://localhost:3306/hotel_reservation
export DB_USERNAME=hotel_user
export DB_PASSWORD=hotel_password

# Configuration des tests
export BASE_URL=http://localhost:8080
export API_PATH=/api

# Configuration du monitoring
export PROMETHEUS_URL=http://localhost:9090
export GRAFANA_URL=http://localhost:3001
```

### Personnalisation des Tests
```bash
# Modifier la charge dans JMeter
vim tests/jmeter/HotelReservationREST.jmx

# Modifier les scénarios k6
vim tests/k6/hotel-reservation-rest-test.js

# Ajuster les seuils de performance
vim tests/locust/locustfile.py
```

## Monitoring et Analyse

### 1. Métriques Prometheus
Accéder à http://localhost:9090 pour :
- Visualiser les métriques en temps réel
- Créer des requêtes Prometheus
- Exporter les données d'analyse

### 2. Tableaux de Bord Grafana
Accéder à http://localhost:3001 (admin/admin) :
- Dashboard API Performance
- Dashboard Infrastructure
- Dashboard Tests de Charge
- Alertes configurées automatiquement

### 3. Tracing Distribué Jaeger
Accéder à http://localhost:16686 pour :
- Suivre les requêtes à travers les services
- Identifier les goulots d'étranglement
- Analyser les latences par service

### 4. Logs Centralisés
Accéder à http://localhost:5601 pour Kibana :
- Analyser les logs applicatifs
- Créer des alertes sur les erreurs
- Corréler les logs avec les métriques

## Résultats Attendus

### 1. Temps de Réponse
- **REST**: 18-245ms selon taille message
- **SOAP**: 85-520ms selon taille message  
- **GraphQL**: 25-280ms selon taille message
- **gRPC**: 12-95ms selon taille message

### 2. Débit (req/s)
- **REST**: 850-32,000 req/s
- **SOAP**: 320-14,500 req/s
- **GraphQL**: 720-29,500 req/s
- **gRPC**: 1,250-48,000 req/s

### 3. Consommation Ressources
- **CPU**: gRPC < REST < GraphQL < SOAP
- **Mémoire**: gRPC < REST < GraphQL < SOAP

## Dépannage

### Problèmes Communs

#### 1. Services ne démarrant pas
```bash
# Vérifier les ports
netstat -tulpn | grep :8080

# Nettoyer les conteneurs
docker-compose down -v
docker system prune -f

# Redémarrer
docker-compose up -d
```

#### 2. Base de données inaccessible
```bash
# Vérifier le service MySQL
docker-compose exec mysql mysql -u root -p

# Recréer la base de données
docker-compose exec mysql mysql -u root -p -e "DROP DATABASE IF EXISTS hotel_reservation; CREATE DATABASE hotel_reservation;"
```

#### 3. Tests de charge échouent
```bash
# Vérifier l'API accessible
curl -f http://localhost:8080/actuator/health

# Augmenter les limites système
ulimit -n 65536
sysctl -w net.core.somaxconn=65536
```

#### 4. Monitoring ne fonctionne pas
```bash
# Vérifier Prometheus
curl http://localhost:9090/api/v1/targets

# Vérifier Grafana
curl http://localhost:3001/api/health

# Redémarrer les services de monitoring
docker-compose restart prometheus grafana jaeger
```

## Optimisations

### 1. Performance Base de Données
```sql
-- Index recommandés pour les performances
CREATE INDEX idx_reservation_composite ON Reservation(client_id, date_debut, date_fin);
CREATE INDEX idx_chambre_disponible_dates ON Chambre(disponible, created_at);
```

### 2. Configuration JVM
```bash
# Variables JVM optimisées
JAVA_OPTS="-Xms2g -Xmx8g -XX:+UseG1GC -XX:MaxGCPauseMillis=200"
```

### 3. Configuration Docker
```yaml
# Ressources optimisées dans docker-compose.yml
deploy:
  resources:
    limits:
      memory: 8G
      cpus: '4.0'
    reservations:
      memory: 6G
      cpus: '3.0'
```

## Extension de l'Étude

### 1. Ajouter de Nouvelles APIs
1. Créer le répertoire backend/nouvelle-api
2. Implémenter les endpoints CRUD
3. Ajouter les tests de charge
4. Configurer le monitoring
5. Mettre à jour docker-compose.yml

### 2. Nouveaux Scénarios de Test
1. Modifier les scripts de test
2. Ajouter nouvelles métriques
3. Créer de nouveaux dashboards Grafana
4. Documenter les résultats

### 3. Tests de Sécurité
```bash
# Tests avec OWASP ZAP
docker run -t owasp/zap2docker-stable zap-baseline.py -t http://localhost:8080

# Tests avec Burp Suite
# Configuration manuelle requise
```

## Support et Documentation

### Documentation Complète
- **Rapport Final**: documentation/rapport-final.md
- **Schéma BDD**: database/schema.sql
- **API Docs**: http://localhost:8080/swagger-ui.html
- **GraphQL Playground**: http://localhost:4000/graphql

### Communauté et Contribution
- Issues : GitHub repository
- Documentation : Wiki du projet
- Support : Email support@example.com

---

**Note**: Cette étude de cas est conçue pour être exécutée dans un environnement contrôlé. Pour les tests en production, adaptez les configurations de sécurité et de performance selon vos besoins spécifiques.
