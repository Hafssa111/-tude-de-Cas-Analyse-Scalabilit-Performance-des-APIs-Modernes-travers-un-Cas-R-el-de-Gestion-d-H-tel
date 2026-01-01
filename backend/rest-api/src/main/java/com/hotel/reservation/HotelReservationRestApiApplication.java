package com.hotel.reservation;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.transaction.annotation.EnableTransactionManagement;

/**
 * Classe principale de l'application REST API pour la gestion des réservations d'hôtel
 * 
 * Cette application Spring Boot implémente une API REST complète pour l'étude de cas
 * sur la performance et la scalabilité des APIs modernes.
 * 
 * Fonctionnalités :
 * - CRUD complet pour les clients, chambres et réservations
 * - Authentification JWT
 * - Monitoring avec Prometheus et Micrometer
 * - Documentation OpenAPI/Swagger
 * - Support H2 pour les tests et MySQL pour la production
 * 
 * @author Étude de Cas Performance APIs
 * @version 1.0.0
 */
@SpringBootApplication
@EnableJpaRepositories
@EnableTransactionManagement
public class HotelReservationRestApiApplication {

    public static void main(String[] args) {
        SpringApplication.run(HotelReservationRestApiApplication.class, args);
    }

    /**
     * Événement déclenché lorsque l'application est prête
     * Utilisé pour afficher des informations de démarrage pour les tests de performance
     */
    @EventListener(ApplicationReadyEvent.class)
    public void onApplicationReady() {
        System.out.println("=".repeat(80));
        System.out.println("🏨 HOTEL RESERVATION REST API - ÉTUDE DE CAS PERFORMANCE");
        System.out.println("=".repeat(80));
        System.out.println("📊 API Documentation: http://localhost:8080/swagger-ui.html");
        System.out.println("🔍 Health Check: http://localhost:8080/actuator/health");
        System.out.println("📈 Metrics: http://localhost:8080/actuator/prometheus");
        System.out.println("🔐 Auth Endpoint: http://localhost:8080/api/auth/login");
        System.out.println("🏠 Base URL: http://localhost:8080/api");
        System.out.println("=".repeat(80));
        System.out.println("⚡ Prête pour les tests de performance !");
        System.out.println("=".repeat(80));
    }
}
