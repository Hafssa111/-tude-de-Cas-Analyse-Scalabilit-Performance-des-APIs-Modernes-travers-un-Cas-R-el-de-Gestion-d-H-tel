"""
Tests de charge Locust pour l'API REST de réservation d'hôtel
Étude de cas : Analyse Scalabilité/Performance des APIs Modernes
"""

from locust import HttpUser, task, between, tag, events
from locust.env import Environment
import random
import json
import time

# Données de test
TEST_CLIENTS = [
    {
        "clientId": "550e8400-e29b-41d4-a716-446655440001",
        "chambreId": "660e8400-e29b-41d4-a716-446655440001",
        "dateDebut": "2024-03-15",
        "dateFin": "2024-03-17",
        "preferences": "Chambre calme"
    },
    {
        "clientId": "550e8400-e29b-41d4-a716-446655440002",
        "chambreId": "660e8400-e29b-41d4-a716-446655440002",
        "dateDebut": "2024-04-10",
        "dateFin": "2024-04-12",
        "preferences": "Vue sur jardin"
    },
    {
        "clientId": "550e8400-e29b-41d4-a716-446655440003",
        "chambreId": "660e8400-e29b-41d4-a716-446655440003",
        "dateDebut": "2024-05-20",
        "dateFin": "2024-05-22",
        "preferences": "Suite luxueuse"
    }
]

EXISTING_RESERVATION_IDS = [
    "770e8400-e29b-41d4-a716-446655440001",
    "770e8400-e29b-41d4-a716-446655440002"
]

class HotelReservationBehavior(HttpUser):
    """
    Comportement utilisateur pour les tests de charge de l'API de réservation d'hôtel
    """
    
    def on_start(self):
        """Initialisation de l'utilisateur"""
        self.headers = {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        }
        print(f"🚀 Utilisateur {self.username} démarré")

    @tag('create_reservation')
    @task(4)
    def create_reservation(self):
        """Créer une nouvelle réservation"""
        client_data = random.choice(TEST_CLIENTS)
        
        with self.client.post("/api/reservations", 
                          data=json.dumps(client_data),
                          headers=self.headers,
                          catch_response=True) as response:
            
            if response.status_code == 201:
                print(f"✅ Réservation créée: {response.json().get('id', 'N/A')}")
            else:
                print(f"❌ Erreur création réservation: {response.status_code}")
                print(f"Response: {response.text}")

    @tag('get_reservation')
    @task(3)
    def get_reservation(self):
        """Consulter une réservation existante"""
        reservation_id = random.choice(EXISTING_RESERVATION_IDS)
        
        with self.client.get(f"/api/reservations/{reservation_id}",
                         headers=self.headers,
                         catch_response=True) as response:
            
            if response.status_code == 200:
                print(f"✅ Réservation consultée: {reservation_id}")
            else:
                print(f"❌ Erreur consultation réservation: {response.status_code}")

    @tag('update_reservation')
    @task(2)
    def update_reservation(self):
        """Modifier une réservation existante"""
        reservation_id = random.choice(EXISTING_RESERVATION_IDS)
        
        update_data = {
            "clientId": "550e8400-e29b-41d4-a716-446655440001",
            "chambreId": "660e8400-e29b-41d4-a716-446655440001",
            "dateDebut": "2024-03-16",
            "dateFin": "2024-03-18",
            "preferences": "Chambre calme, près ascenseur"
        }
        
        with self.client.put(f"/api/reservations/{reservation_id}",
                          data=json.dumps(update_data),
                          headers=self.headers,
                          catch_response=True) as response:
            
            if response.status_code == 200:
                print(f"✅ Réservation mise à jour: {reservation_id}")
            else:
                print(f"❌ Erreur mise à jour réservation: {response.status_code}")

    @tag('delete_reservation')
    @task(1)
    def delete_reservation(self):
        """Supprimer une réservation"""
        reservation_id = "770e8400-e29b-41d4-a716-446655440003"  # ID de test
        
        with self.client.delete(f"/api/reservations/{reservation_id}",
                            headers=self.headers,
                            catch_response=True) as response:
            
            if response.status_code == 204:
                print(f"✅ Réservation supprimée: {reservation_id}")
            else:
                print(f"❌ Erreur suppression réservation: {response.status_code}")

    @tag('performance_test')
    @task(1)
    def performance_test_small(self):
        """Test de performance avec message 1KB"""
        with self.client.get("/api/reservations/performance-test?size=1",
                         headers=self.headers,
                         catch_response=True) as response:
            
            if response.status_code == 200:
                print(f"📊 Test performance 1KB: {len(response.text)} octets")
            else:
                print(f"❌ Erreur test performance 1KB: {response.status_code}")

    @tag('performance_test')
    @task(1)
    def performance_test_medium(self):
        """Test de performance avec message 10KB"""
        with self.client.get("/api/reservations/performance-test?size=10",
                         headers=self.headers,
                         catch_response=True) as response:
            
            if response.status_code == 200:
                print(f"📊 Test performance 10KB: {len(response.text)} octets")
            else:
                print(f"❌ Erreur test performance 10KB: {response.status_code}")

    @tag('performance_test')
    @task(1)
    def performance_test_large(self):
        """Test de performance avec message 100KB"""
        with self.client.get("/api/reservations/performance-test?size=100",
                         headers=self.headers,
                         catch_response=True) as response:
            
            if response.status_code == 200:
                print(f"📊 Test performance 100KB: {len(response.text)} octets")
            else:
                print(f"❌ Erreur test performance 100KB: {response.status_code}")


class WebsiteUser(HttpUser):
    """
    Utilisateur de base pour accéder au site web
    """
    wait_time = between(1, 3)
    
    @task
    def load_homepage(self):
        """Charger la page d'accueil"""
        self.client.get("/")


# Fonctions de monitoring et statistiques
def on_request_success(request_type, name, response_time, response_length, **kwargs):
    """Callback pour les requêtes réussies"""
    print(f"✅ Succès: {name} - {response_time:.2f}ms - {response_length} octets")

def on_request_failure(request_type, name, response_time, exception, **kwargs):
    """Callback pour les requêtes échouées"""
    print(f"❌ Échec: {name} - {response_time:.2f}ms - {exception}")

# Configuration de l'environnement de test
class TestEnvironment(Environment):
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self.host = "http://localhost:8080"
        
    def start(self):
        print("🎯 Démarrage des tests de charge Locust")
        print(f"📡 Cible: {self.host}")
        print("📊 Métriques disponibles dans l'interface web: http://localhost:8089")
        
        # Enregistrer les callbacks
        events.request_success.add_listener(on_request_success)
        events.request_failure.add_listener(on_request_failure)
        
    def stop(self):
        print("🏁 Arrêt des tests de charge")
        print("📈 Consultez les résultats dans l'interface Locust")

# Configuration des utilisateurs
class StagesUser(HotelReservationBehavior):
    """Utilisateur avec attente réaliste entre les requêtes"""
    wait_time = between(0.5, 2.0)

class ConstantUser(HotelReservationBehavior):
    """Utilisateur avec charge constante"""
    wait_time = between(0.1, 0.5)

class BurstUser(HotelReservationBehavior):
    """Utilisateur pour tests de rafale"""
    wait_time = between(0.01, 0.1)

# Point d'entrée principal
if __name__ == "__main__":
    import os
    
    # Configuration pour l'exécution en ligne de commande
    os.system("locust -f locustfile.py --host http://localhost:8080 --users 100 --spawn-rate 10 --run-time 60s --html report.html")
