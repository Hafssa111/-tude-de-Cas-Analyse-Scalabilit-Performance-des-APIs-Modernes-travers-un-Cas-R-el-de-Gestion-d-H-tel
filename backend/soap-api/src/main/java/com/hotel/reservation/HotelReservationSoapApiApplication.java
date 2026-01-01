package com.hotel.reservation;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;

/**
 * Classe principale de l'application SOAP API pour la gestion des réservations d'hôtel
 * 
 * Cette application Spring Boot implémente une API SOAP complète pour l'étude de cas
 * sur la performance et la scalabilité des APIs modernes.
 * 
 * Fonctionnalités :
 * - CRUD complet pour les réservations avec Apache CXF
 * - Authentification WS-Security
 * - Monitoring avec Prometheus et Micrometer
 * - Support WSDL automatique
 * - Tests de performance intégrés
 * 
 * @author Étude de Cas Performance APIs
 * @version 1.0.0
 */
@SpringBootApplication
public class HotelReservationSoapApiApplication {

    public static void main(String[] args) {
        SpringApplication.run(HotelReservationSoapApiApplication.class, args);
    }

    /**
     * Événement déclenché lorsque l'application est prête
     * Utilisé pour afficher des informations de démarrage pour les tests de performance
     */
    @EventListener(ApplicationReadyEvent.class)
    public void onApplicationReady() {
        System.out.println("=".repeat(80));
        System.out.println("🧼 HOTEL RESERVATION SOAP API - ÉTUDE DE CAS PERFORMANCE");
        System.out.println("=".repeat(80));
        System.out.println("📊 WSDL: http://localhost:8081/hotel-reservation?wsdl");
        System.out.println("🔍 Health Check: http://localhost:8081/actuator/health");
        System.out.println("📈 Metrics: http://localhost:8081/actuator/prometheus");
        System.out.println("🏠 Base URL: http://localhost:8081/services");
        System.out.println("=".repeat(80));
        System.out.println("⚡ Prête pour les tests de performance !");
        System.out.println("=".repeat(80));
    }
}
