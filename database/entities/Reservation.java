package database.entities;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Entité Réservation pour la gestion des réservations d'hôtel
 * Cette classe est partagée entre toutes les implémentations d'API
 */
public class Reservation {
    
    public enum StatutReservation {
        EN_ATTENTE,
        CONFIRMEE,
        ANNULEE,
        TERMINEE
    }

    private UUID id;
    private UUID clientId;
    private UUID chambreId;
    private LocalDate dateDebut;
    private LocalDate dateFin;
    private String preferences;
    private StatutReservation statut;
    private BigDecimal prixTotal;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Références aux objets associés (chargées paresseusement)
    private Client client;
    private Chambre chambre;

    // Constructeurs
    public Reservation() {
        this.id = UUID.randomUUID();
        this.statut = StatutReservation.EN_ATTENTE;
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    public Reservation(UUID clientId, UUID chambreId, LocalDate dateDebut, 
                       LocalDate dateFin, String preferences) {
        this();
        this.clientId = clientId;
        this.chambreId = chambreId;
        this.dateDebut = dateDebut;
        this.dateFin = dateFin;
        this.preferences = preferences;
    }

    public Reservation(UUID id, UUID clientId, UUID chambreId, LocalDate dateDebut, 
                       LocalDate dateFin, String preferences, StatutReservation statut, 
                       BigDecimal prixTotal) {
        this.id = id;
        this.clientId = clientId;
        this.chambreId = chambreId;
        this.dateDebut = dateDebut;
        this.dateFin = dateFin;
        this.preferences = preferences;
        this.statut = statut;
        this.prixTotal = prixTotal;
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    // Getters et Setters
    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public UUID getClientId() {
        return clientId;
    }

    public void setClientId(UUID clientId) {
        this.clientId = clientId;
        this.updatedAt = LocalDateTime.now();
    }

    public UUID getChambreId() {
        return chambreId;
    }

    public void setChambreId(UUID chambreId) {
        this.chambreId = chambreId;
        this.updatedAt = LocalDateTime.now();
    }

    public LocalDate getDateDebut() {
        return dateDebut;
    }

    public void setDateDebut(LocalDate dateDebut) {
        this.dateDebut = dateDebut;
        this.updatedAt = LocalDateTime.now();
    }

    public LocalDate getDateFin() {
        return dateFin;
    }

    public void setDateFin(LocalDate dateFin) {
        this.dateFin = dateFin;
        this.updatedAt = LocalDateTime.now();
    }

    public String getPreferences() {
        return preferences;
    }

    public void setPreferences(String preferences) {
        this.preferences = preferences;
        this.updatedAt = LocalDateTime.now();
    }

    public StatutReservation getStatut() {
        return statut;
    }

    public void setStatut(StatutReservation statut) {
        this.statut = stat;
        this.updatedAt = LocalDateTime.now();
    }

    public BigDecimal getPrixTotal() {
        return prixTotal;
    }

    public void setPrixTotal(BigDecimal prixTotal) {
        this.prixTotal = prixTotal;
        this.updatedAt = LocalDateTime.now();
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public Client getClient() {
        return client;
    }

    public void setClient(Client client) {
        this.client = client;
    }

    public Chambre getChambre() {
        return chambre;
    }

    public void setChambre(Chambre chambre) {
        this.chambre = chambre;
    }

    // Méthodes utilitaires
    public long getNombreNuits() {
        if (dateDebut != null && dateFin != null) {
            return java.time.temporal.ChronoUnit.DAYS.between(dateDebut, dateFin);
        }
        return 0;
    }

    public boolean estActive() {
        return statut == StatutReservation.EN_ATTENTE || statut == StatutReservation.CONFIRMEE;
    }

    public boolean estEnCours() {
        LocalDate aujourdHui = LocalDate.now();
        return this.statut == StatutReservation.CONFIRMEE && 
               !aujourdHui.isBefore(dateDebut) && 
               aujourdHui.isBefore(dateFin);
    }

    public void confirmer() {
        this.statut = StatutReservation.CONFIRMEE;
        this.updatedAt = LocalDateTime.now();
    }

    public void annuler() {
        this.statut = StatutReservation.ANNULEE;
        this.updatedAt = LocalDateTime.now();
    }

    public void terminer() {
        this.statut = StatutReservation.TERMINEE;
        this.updatedAt = LocalDateTime.now();
    }

    public void calculerPrixTotal(BigDecimal prixParNuit) {
        long nbNuits = getNombreNuits();
        this.prixTotal = prixParNuit.multiply(BigDecimal.valueOf(nbNuits));
        this.updatedAt = LocalDateTime.now();
    }

    @Override
    public String toString() {
        return "Reservation{" +
                "id=" + id +
                ", clientId=" + clientId +
                ", chambreId=" + chambreId +
                ", dateDebut=" + dateDebut +
                ", dateFin=" + dateFin +
                ", preferences='" + preferences + '\'' +
                ", statut=" + statut +
                ", prixTotal=" + prixTotal +
                ", createdAt=" + createdAt +
                '}';
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        Reservation that = (Reservation) o;
        return id.equals(that.id);
    }

    @Override
    public int hashCode() {
        return id.hashCode();
    }
}
