package com.hotel.reservation.controllers;

import com.hotel.reservation.dto.ReservationDTO;
import com.hotel.reservation.services.ReservationService;
import io.micrometer.core.annotation.Counted;
import io.micrometer.core.annotation.Timed;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * Contrôleur REST pour la gestion des réservations
 * 
 * Ce contrôleur implémente les opérations CRUD pour les réservations
 * et inclut des métriques de performance pour l'étude de cas.
 */
@RestController
@RequestMapping("/api/reservations")
@Tag(name = "Gestion des Réservations", description = "Opérations CRUD pour les réservations d'hôtel")
@CrossOrigin(origins = "*")
public class ReservationController {

    private final ReservationService reservationService;

    @Autowired
    public ReservationController(ReservationService reservationService) {
        this.reservationService = reservationService;
    }

    /**
     * Crée une nouvelle réservation
     * 
     * @param reservationDTO Les informations de la réservation
     * @return La réservation créée
     */
    @PostMapping
    @Operation(summary = "Créer une réservation", description = "Crée une nouvelle réservation dans le système")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Réservation créée avec succès"),
        @ApiResponse(responseCode = "400", description = "Données invalides"),
        @ApiResponse(responseCode = "409", description = "Conflit de disponibilité")
    })
    @Timed(value = "reservation.create.time", description = "Temps de création de réservation")
    @Counted(value = "reservation.create.count", description = "Nombre de créations de réservation")
    public ResponseEntity<ReservationDTO> createReservation(
            @Valid @RequestBody ReservationDTO reservationDTO) {
        
        ReservationDTO created = reservationService.createReservation(reservationDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    /**
     * Récupère une réservation par son ID
     * 
     * @param id L'identifiant de la réservation
     * @return La réservation trouvée
     */
    @GetMapping("/{id}")
    @Operation(summary = "Récupérer une réservation", description = "Récupère une réservation par son identifiant")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Réservation trouvée"),
        @ApiResponse(responseCode = "404", description = "Réservation non trouvée")
    })
    @Timed(value = "reservation.get.time", description = "Temps de récupération de réservation")
    @Counted(value = "reservation.get.count", description = "Nombre de consultations de réservation")
    public ResponseEntity<ReservationDTO> getReservation(
            @Parameter(description = "ID de la réservation") @PathVariable UUID id) {
        
        ReservationDTO reservation = reservationService.getReservationById(id);
        return ResponseEntity.ok(reservation);
    }

    /**
     * Met à jour une réservation existante
     * 
     * @param id L'identifiant de la réservation
     * @param reservationDTO Les nouvelles informations
     * @return La réservation mise à jour
     */
    @PutMapping("/{id}")
    @Operation(summary = "Mettre à jour une réservation", description = "Met à jour les informations d'une réservation")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Réservation mise à jour"),
        @ApiResponse(responseCode = "404", description = "Réservation non trouvée"),
        @ApiResponse(responseCode = "400", description = "Données invalides")
    })
    @Timed(value = "reservation.update.time", description = "Temps de mise à jour de réservation")
    @Counted(value = "reservation.update.count", description = "Nombre de mises à jour de réservation")
    public ResponseEntity<ReservationDTO> updateReservation(
            @Parameter(description = "ID de la réservation") @PathVariable UUID id,
            @Valid @RequestBody ReservationDTO reservationDTO) {
        
        ReservationDTO updated = reservationService.updateReservation(id, reservationDTO);
        return ResponseEntity.ok(updated);
    }

    /**
     * Supprime une réservation
     * 
     * @param id L'identifiant de la réservation à supprimer
     * @return Réponse vide avec statut 204
     */
    @DeleteMapping("/{id}")
    @Operation(summary = "Supprimer une réservation", description = "Supprime une réservation du système")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Réservation supprimée"),
        @ApiResponse(responseCode = "404", description = "Réservation non trouvée")
    })
    @Timed(value = "reservation.delete.time", description = "Temps de suppression de réservation")
    @Counted(value = "reservation.delete.count", description = "Nombre de suppressions de réservation")
    public ResponseEntity<Void> deleteReservation(
            @Parameter(description = "ID de la réservation") @PathVariable UUID id) {
        
        reservationService.deleteReservation(id);
        return ResponseEntity.noContent().build();
    }

    /**
     * Récupère toutes les réservations avec pagination
     * 
     * @param page Numéro de page (défaut: 0)
     * @param size Taille de la page (défaut: 20)
     * @param sort Champ de tri (défaut: createdAt)
     * @param direction Direction du tri (défaut: DESC)
     * @return Page de réservations
     */
    @GetMapping
    @Operation(summary = "Lister les réservations", description = "Récupère la liste des réservations avec pagination")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Liste des réservations récupérée")
    })
    @Timed(value = "reservation.list.time", description = "Temps de liste des réservations")
    @Counted(value = "reservation.list.count", description = "Nombre de listes de réservations")
    public ResponseEntity<Page<ReservationDTO>> getAllReservations(
            @Parameter(description = "Numéro de page") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "20") int size,
            @Parameter(description = "Champ de tri") @RequestParam(defaultValue = "createdAt") String sort,
            @Parameter(description = "Direction du tri") @RequestParam(defaultValue = "DESC") String direction) {
        
        Sort.Direction sortDirection = Sort.Direction.fromString(direction);
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortDirection, sort));
        
        Page<ReservationDTO> reservations = reservationService.getAllReservations(pageable);
        return ResponseEntity.ok(reservations);
    }

    /**
     * Récupère les réservations d'un client
     * 
     * @param clientId L'identifiant du client
     * @return Liste des réservations du client
     */
    @GetMapping("/client/{clientId}")
    @Operation(summary = "Réservations d'un client", description = "Récupère toutes les réservations d'un client spécifique")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Réservations du client récupérées"),
        @ApiResponse(responseCode = "404", description = "Client non trouvé")
    })
    @Timed(value = "reservation.by_client.time", description = "Temps de recherche par client")
    @Counted(value = "reservation.by_client.count", description = "Nombre de recherches par client")
    public ResponseEntity<List<ReservationDTO>> getReservationsByClient(
            @Parameter(description = "ID du client") @PathVariable UUID clientId) {
        
        List<ReservationDTO> reservations = reservationService.getReservationsByClientId(clientId);
        return ResponseEntity.ok(reservations);
    }

    /**
     * Confirme une réservation
     * 
     * @param id L'identifiant de la réservation
     * @return La réservation confirmée
     */
    @PostMapping("/{id}/confirm")
    @Operation(summary = "Confirmer une réservation", description = "Change le statut d'une réservation à CONFIRMEE")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Réservation confirmée"),
        @ApiResponse(responseCode = "404", description = "Réservation non trouvée")
    })
    @Timed(value = "reservation.confirm.time", description = "Temps de confirmation de réservation")
    @Counted(value = "reservation.confirm.count", description = "Nombre de confirmations de réservation")
    public ResponseEntity<ReservationDTO> confirmReservation(
            @Parameter(description = "ID de la réservation") @PathVariable UUID id) {
        
        ReservationDTO confirmed = reservationService.confirmReservation(id);
        return ResponseEntity.ok(confirmed);
    }

    /**
     * Annule une réservation
     * 
     * @param id L'identifiant de la réservation
     * @return La réservation annulée
     */
    @PostMapping("/{id}/cancel")
    @Operation(summary = "Annuler une réservation", description = "Change le statut d'une réservation à ANNULEE")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Réservation annulée"),
        @ApiResponse(responseCode = "404", description = "Réservation non trouvée")
    })
    @Timed(value = "reservation.cancel.time", description = "Temps d'annulation de réservation")
    @Counted(value = "reservation.cancel.count", description = "Nombre d'annulations de réservation")
    public ResponseEntity<ReservationDTO> cancelReservation(
            @Parameter(description = "ID de la réservation") @PathVariable UUID id) {
        
        ReservationDTO cancelled = reservationService.cancelReservation(id);
        return ResponseEntity.ok(cancelled);
    }

    /**
     * Endpoint de test de performance pour simuler différentes tailles de messages
     * 
     * @param size Taille du message en KB (1, 10, 100)
     * @return Message de test
     */
    @GetMapping("/performance-test")
    @Operation(summary = "Test de performance", description = "Endpoint pour tester la performance avec différentes tailles de messages")
    @Timed(value = "reservation.performance_test.time", description = "Temps de test de performance")
    @Counted(value = "reservation.performance_test.count", description = "Nombre de tests de performance")
    public ResponseEntity<String> performanceTest(
            @Parameter(description = "Taille du message en KB") @RequestParam(defaultValue = "1") int size) {
        
        StringBuilder sb = new StringBuilder();
        String testData = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. ";
        
        for (int i = 0; i < size * 20; i++) {
            sb.append(testData);
        }
        
        return ResponseEntity.ok("Performance test data (" + size + "KB): " + sb.toString().substring(0, Math.min(100, sb.length())) + "...");
    }
}
