/**
 * Script de test de charge k6 pour l'API REST de réservation d'hôtel
 * Étude de cas : Analyse Scalabilité/Performance des APIs Modernes
 * 
 * Ce script teste les performances de l'API REST avec différentes charges
 * et tailles de messages selon les scénarios définis dans l'étude de cas.
 */

import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend, textSummary } from 'k6/metrics';

// Configuration des métriques personnalisées
const createReservationRate = new Rate('create_reservation_rate');
const getReservationRate = new Rate('get_reservation_rate');
const updateReservationRate = new Rate('update_reservation_rate');
const deleteReservationRate = new Rate('delete_reservation_rate');

const createReservationLatency = new Trend('create_reservation_latency');
const getReservationLatency = new Trend('get_reservation_latency');
const updateReservationLatency = new Trend('update_reservation_latency');
const deleteReservationLatency = new Trend('delete_reservation_latency');

// Variables de configuration
const BASE_URL = __ENV.BASE_URL || 'http://localhost:8080';
const API_PATH = '/api';

// Données de test
const testClients = [
    {
        clientId: '550e8400-e29b-41d4-a716-446655440001',
        chambreId: '660e8400-e29b-41d4-a716-446655440001',
        dateDebut: '2024-03-15',
        dateFin: '2024-03-17',
        preferences: 'Chambre calme'
    },
    {
        clientId: '550e8400-e29b-41d4-a716-446655440002',
        chambreId: '660e8400-e29b-41d4-a716-446655440002',
        dateDebut: '2024-04-10',
        dateFin: '2024-04-12',
        preferences: 'Vue sur jardin'
    },
    {
        clientId: '550e8400-e29b-41d4-a716-446655440003',
        chambreId: '660e8400-e29b-41d4-a716-446655440003',
        dateDebut: '2024-05-20',
        dateFin: '2024-05-22',
        preferences: 'Suite luxueuse'
    }
];

const existingReservationIds = [
    '770e8400-e29b-41d4-a716-446655440001',
    '770e8400-e29b-41d4-a716-446655440002'
];

// Configuration des tests
export const options = {
    stages: [
        { duration: '2m', target: 10 },   // Phase 1: 10 utilisateurs simultanés
        { duration: '2m', target: 10 },   // Stabilisation
        { duration: '2m', target: 100 },  // Phase 2: 100 utilisateurs simultanés
        { duration: '2m', target: 100 },  // Stabilisation
        { duration: '2m', target: 500 },  // Phase 3: 500 utilisateurs simultanés
        { duration: '2m', target: 500 },  // Stabilisation
        { duration: '2m', target: 1000 }, // Phase 4: 1000 utilisateurs simultanés
        { duration: '2m', target: 1000 }, // Stabilisation
        { duration: '2m', target: 0 },    // Phase de refroidissement
    ],
    thresholds: {
        http_req_duration: ['p(95)<500'], // 95% des requêtes < 500ms
        http_req_failed: ['rate<0.1'],     // Taux d'erreur < 10%
        create_reservation_rate: ['rate>0.95'], // 95% des créations réussies
        get_reservation_rate: ['rate>0.98'],    // 98% des lectures réussies
    },
    ext: {
        loadimpact: {
            projectID: 123456,
            name: 'Hotel Reservation REST API Performance Test'
        }
    }
};

// Fonction pour créer une réservation
function createReservation(clientData) {
    const payload = JSON.stringify(clientData);
    const params = {
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        }
    };

    const response = http.post(`${BASE_URL}${API_PATH}/reservations`, payload, params);
    
    const success = check(response, {
        'create reservation status is 201': (r) => r.status === 201,
        'create reservation response time < 500ms': (r) => r.timings.duration < 500,
        'create reservation has valid JSON': (r) => r.headers['Content-Type'].includes('application/json'),
    });

    createReservationRate.add(success);
    createReservationLatency.add(response.timings.duration);
    
    return {
        success,
        response,
        reservationId: response.json('id') || null
    };
}

// Fonction pour consulter une réservation
function getReservation(reservationId) {
    const params = {
        headers: {
            'Accept': 'application/json'
        }
    };

    const response = http.get(`${BASE_URL}${API_PATH}/reservations/${reservationId}`, params);
    
    const success = check(response, {
        'get reservation status is 200': (r) => r.status === 200,
        'get reservation response time < 200ms': (r) => r.timings.duration < 200,
        'get reservation has valid data': (r) => r.json('id') === reservationId,
    });

    getReservationRate.add(success);
    getReservationLatency.add(response.timings.duration);
    
    return { success, response };
}

// Fonction pour modifier une réservation
function updateReservation(reservationId, updateData) {
    const payload = JSON.stringify(updateData);
    const params = {
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        }
    };

    const response = http.put(`${BASE_URL}${API_PATH}/reservations/${reservationId}`, payload, params);
    
    const success = check(response, {
        'update reservation status is 200': (r) => r.status === 200,
        'update reservation response time < 300ms': (r) => r.timings.duration < 300,
    });

    updateReservationRate.add(success);
    updateReservationLatency.add(response.timings.duration);
    
    return { success, response };
}

// Fonction pour supprimer une réservation
function deleteReservation(reservationId) {
    const params = {
        headers: {
            'Accept': 'application/json'
        }
    };

    const response = http.del(`${BASE_URL}${API_PATH}/reservations/${reservationId}`, null, params);
    
    const success = check(response, {
        'delete reservation status is 204': (r) => r.status === 204,
        'delete reservation response time < 250ms': (r) => r.timings.duration < 250,
    });

    deleteReservationRate.add(success);
    deleteReservationLatency.add(response.timings.duration);
    
    return { success, response };
}

// Fonction pour tester la performance avec différentes tailles de messages
function performanceTest(sizeKB) {
    const response = http.get(`${BASE_URL}${API_PATH}/reservations/performance-test?size=${sizeKB}`);
    
    check(response, {
        `performance test ${sizeKB}KB status is 200`: (r) => r.status === 200,
        `performance test ${sizeKB}KB response time < ${sizeKB * 10}ms`: (r) => r.timings.duration < sizeKB * 10,
    });
    
    return response.timings.duration;
}

// Scénario de test principal
export default function () {
    const random = Math.random();
    
    // 40% - Création de réservation (test d'écriture)
    if (random < 0.4) {
        const clientData = testClients[Math.floor(Math.random() * testClients.length)];
        createReservation(clientData);
    }
    // 30% - Consultation de réservation (test de lecture)
    else if (random < 0.7) {
        const reservationId = existingReservationIds[Math.floor(Math.random() * existingReservationIds.length)];
        getReservation(reservationId);
    }
    // 15% - Modification de réservation
    else if (random < 0.85) {
        const reservationId = existingReservationIds[Math.floor(Math.random() * existingReservationIds.length)];
        const updateData = {
            clientId: '550e8400-e29b-41d4-a716-446655440001',
            chambreId: '660e8400-e29b-41d4-a716-446655440001',
            dateDebut: '2024-03-16',
            dateFin: '2024-03-18',
            preferences: 'Chambre calme, près ascenseur'
        };
        updateReservation(reservationId, updateData);
    }
    // 10% - Suppression de réservation
    else if (random < 0.95) {
        // Utiliser un ID de réservation qui peut être supprimé
        const reservationId = '770e8400-e29b-41d4-a716-446655440003';
        deleteReservation(reservationId);
    }
    // 5% - Tests de performance avec différentes tailles
    else {
        const sizes = [1, 10, 100];
        const size = sizes[Math.floor(Math.random() * sizes.length)];
        performanceTest(size);
    }
    
    sleep(0.1); // Pause de 100ms entre les requêtes
}

// Fonction de setup (exécutée au début du test)
export function setup() {
    console.log(`🚀 Démarrage des tests de charge pour l'API REST`);
    console.log(`📡 URL de base: ${BASE_URL}`);
    console.log(`🔧 Configuration: ${JSON.stringify(options.stages)}`);
    
    // Vérifier que l'API est accessible
    const response = http.get(`${BASE_URL}${API_PATH}/reservations/performance-test?size=1`);
    if (response.status !== 200) {
        throw new Error(`L'API n'est pas accessible. Status: ${response.status}`);
    }
    
    return { startTime: new Date().toISOString() };
}

// Fonction de teardown (exécutée à la fin du test)
export function teardown(data) {
    console.log(`🏁 Fin des tests de charge`);
    console.log(`⏰ Durée totale: ${new Date() - new Date(data.startTime)}ms`);
    console.log(`📊 Métriques collectées et prêtes pour l'analyse`);
}

// Configuration des tags pour l'analyse
export function handleSummary(data) {
    return {
        'rest-api-summary.json': data,
        stdout: textSummary(data, { indent: ' ', enableColors: true }),
    };
}
