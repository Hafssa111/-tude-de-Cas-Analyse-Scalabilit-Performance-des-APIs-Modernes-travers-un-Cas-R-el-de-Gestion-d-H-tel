package database.entities;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Entité Chambre pour la gestion des réservations d'hôtel
 * Cette classe est partagée entre toutes les implémentations d'API
 */
public class Chambre {
    
    public enum TypeChambre {
        SIMPLE,
        DOUBLE,
        SUITE
    }

    private UUID id;
    private TypeChambre type;
    private BigDecimal prix;
    private boolean disponible;
    private String numero;
    private int etage;
    private String description;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Constructeurs
    public Chambre() {
        this.id = UUID.randomUUID();
        this.disponible = true;
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    public Chambre(TypeChambre type, BigDecimal prix, String numero, int etage, String description) {
        this();
        this.type = type;
        this.prix = prix;
        this.numero = numero;
        this.etage = etage;
        this.description = description;
    }

    public Chambre(UUID id, TypeChambre type, BigDecimal prix, boolean disponible, 
                   String numero, int etage, String description) {
        this.id = id;
        this.type = type;
        this.prix = prix;
        this.disponible = disponible;
        this.numero = numero;
        this.etage = etage;
        this.description = description;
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

    public TypeChambre getType() {
        return type;
    }

    public void setType(TypeChambre type) {
        this.type = type;
        this.updatedAt = LocalDateTime.now();
    }

    public BigDecimal getPrix() {
        return prix;
    }

    public void setPrix(BigDecimal prix) {
        this.prix = prix;
        this.updatedAt = LocalDateTime.now();
    }

    public boolean isDisponible() {
        return disponible;
    }

    public void setDisponible(boolean disponible) {
        this.disponible = disponible;
        this.updatedAt = LocalDateTime.now();
    }

    public String getNumero() {
        return numero;
    }

    public void setNumero(String numero) {
        this.numero = numero;
        this.updatedAt = LocalDateTime.now();
    }

    public int getEtage() {
        return etage;
    }

    public void setEtage(int etage) {
        this.etage = etage;
        this.updatedAt = LocalDateTime.now();
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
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

    // Méthodes utilitaires
    public String getNomComplet() {
        return "Chambre " + numero + " (Étage " + etage + " - " + type + ")";
    }

    public void marquerCommeReservee() {
        this.disponible = false;
        this.updatedAt = LocalDateTime.now();
    }

    public void marquerCommeDisponible() {
        this.disponible = true;
        this.updatedAt = LocalDateTime.now();
    }

    @Override
    public String toString() {
        return "Chambre{" +
                "id=" + id +
                ", type=" + type +
                ", prix=" + prix +
                ", disponible=" + disponible +
                ", numero='" + numero + '\'' +
                ", etage=" + etage +
                ", description='" + description + '\'' +
                ", createdAt=" + createdAt +
                '}';
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        Chambre chambre = (Chambre) o;
        return id.equals(chambre.id);
    }

    @Override
    public int hashCode() {
        return id.hashCode();
    }
}
