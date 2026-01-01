-- Schema de la base de données pour l'étude de cas de gestion d'hôtel
-- Compatible avec MySQL et PostgreSQL

-- Création de la base de données
CREATE DATABASE IF NOT EXISTS hotel_reservation;
USE hotel_reservation;

-- Table Client
CREATE TABLE Client (
    id UUID PRIMARY KEY DEFAULT (UUID()),
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    telephone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Table Chambre
CREATE TABLE Chambre (
    id UUID PRIMARY KEY DEFAULT (UUID()),
    type ENUM('SIMPLE', 'DOUBLE', 'SUITE') NOT NULL,
    prix DECIMAL(10,2) NOT NULL,
    disponible BOOLEAN DEFAULT TRUE,
    numero VARCHAR(10) UNIQUE NOT NULL,
    etage INT NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Table Réservation
CREATE TABLE Reservation (
    id UUID PRIMARY KEY DEFAULT (UUID()),
    client_id UUID NOT NULL,
    chambre_id UUID NOT NULL,
    date_debut DATE NOT NULL,
    date_fin DATE NOT NULL,
    preferences TEXT,
    statut ENUM('EN_ATTENTE', 'CONFIRMEE', 'ANNULEE', 'TERMINEE') DEFAULT 'EN_ATTENTE',
    prix_total DECIMAL(10,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (client_id) REFERENCES Client(id) ON DELETE CASCADE,
    FOREIGN KEY (chambre_id) REFERENCES Chambre(id) ON DELETE CASCADE,
    
    CONSTRAINT chk_dates CHECK (date_fin > date_debut)
);

-- Index pour optimiser les performances
CREATE INDEX idx_client_email ON Client(email);
CREATE INDEX idx_chambre_disponible ON Chambre(disponible);
CREATE INDEX idx_reservation_dates ON Reservation(date_debut, date_fin);
CREATE INDEX idx_reservation_client ON Reservation(client_id);
CREATE INDEX idx_reservation_chambre ON Reservation(chambre_id);
CREATE INDEX idx_reservation_statut ON Reservation(statut);

-- Insertion de données de test
INSERT INTO Client (id, nom, prenom, email, telephone) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'Dupont', 'Jean', 'jean.dupont@email.com', '0123456789'),
('550e8400-e29b-41d4-a716-446655440002', 'Martin', 'Marie', 'marie.martin@email.com', '0234567890'),
('550e8400-e29b-41d4-a716-446655440003', 'Bernard', 'Pierre', 'pierre.bernard@email.com', '0345678901');

INSERT INTO Chambre (id, type, prix, disponible, numero, etage, description) VALUES
('660e8400-e29b-41d4-a716-446655440001', 'SIMPLE', 89.99, TRUE, '101', 1, 'Chambre simple avec lit double et salle de bain privée'),
('660e8400-e29b-41d4-a716-446655440002', 'DOUBLE', 129.99, TRUE, '201', 2, 'Chambre double avec deux lits simples et balcon'),
('660e8400-e29b-41d4-a716-446655440003', 'SUITE', 249.99, TRUE, '301', 3, 'Suite luxueuse avec salon séparé et vue sur la ville');

INSERT INTO Reservation (id, client_id, chambre_id, date_debut, date_fin, preferences, statut, prix_total) VALUES
('770e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440001', '2024-01-15', '2024-01-17', 'Chambre calme, près de l''ascenseur', 'CONFIRMEE', 179.98),
('770e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440002', '660e8400-e29b-41d4-a716-446655440002', '2024-02-10', '2024-02-15', 'Vue sur le jardin', 'EN_ATTENTE', 649.95);

-- Vue pour les statistiques de performance
CREATE VIEW v_reservation_stats AS
SELECT 
    COUNT(*) as total_reservations,
    AVG(prix_total) as prix_moyen,
    COUNT(CASE WHEN statut = 'CONFIRMEE' THEN 1 END) as reservations_confirmees,
    COUNT(CASE WHEN statut = 'ANNULEE' THEN 1 END) as reservations_annulees,
    DATE_FORMAT(created_at, '%Y-%m') as mois
FROM Reservation 
GROUP BY DATE_FORMAT(created_at, '%Y-%m');
