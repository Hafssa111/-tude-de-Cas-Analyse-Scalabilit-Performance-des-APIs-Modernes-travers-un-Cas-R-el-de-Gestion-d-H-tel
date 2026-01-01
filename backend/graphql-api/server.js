const { ApolloServer, gql } = require('apollo-server');
const { createServer } = require('http');
const express = require('express');
const { makeExecutableSchema } = require('@graphql-tools');
const { GraphQLScalarType } = require('graphql');
const { MySqlDataSource } = require('apollo-datasource-mysql');
const { Kafka } = require('kafkajs');

// Configuration
require('dotenv').config();

// Schéma GraphQL
const typeDefs = gql`
  scalar Date
  scalar DateTime
  scalar Upload

  enum TypeChambre {
    SIMPLE
    DOUBLE
    SUITE
  }

  enum StatutReservation {
    EN_ATTENTE
    CONFIRMEE
    ANNULEE
    TERMINEE
  }

  type Client {
    id: ID!
    nom: String!
    prenom: String!
    email: String!
    telephone: String
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  type Chambre {
    id: ID!
    type: TypeChambre!
    prix: Float!
    disponible: Boolean!
    numero: String!
    etage: Int!
    description: String
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  type Reservation {
    id: ID!
    client: Client!
    chambre: Chambre!
    dateDebut: Date!
    dateFin: Date!
    preferences: String
    statut: StatutReservation!
    prixTotal: Float
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  type PerformanceMetrics {
    timestamp: DateTime!
    apiType: String!
    operation: String!
    responseTime: Int!
    requestSize: Int!
    cpuUsage: Float!
    memoryUsage: Float!
  }

  type Query {
    # Réservations
    reservation(id: ID!): Reservation
    reservations: [Reservation!]!
    reservationsByClient(clientId: ID!): [Reservation!]!
    reservationsByDate(dateDebut: Date!, dateFin: Date!): [Reservation!]!
    
    # Clients
    client(id: ID!): Client
    clients: [Client!]!
    
    # Chambres
    chambre(id: ID!): Chambre
    chambres(disponible: Boolean): [Chambre!]!
    
    # Performance
    performanceMetrics(from: DateTime!, to: DateTime!): [PerformanceMetrics!]!
    
    # Test de performance
    performanceTest(size: Int!): String!
  }

  type Mutation {
    # Opérations CRUD sur réservations
    createReservation(input: ReservationInput!): Reservation!
    updateReservation(id: ID!, input: ReservationInput!): Reservation!
    deleteReservation(id: ID!): Boolean!
    confirmReservation(id: ID!): Reservation!
    
    # Opérations sur clients
    createClient(input: ClientInput!): Client!
    updateClient(id: ID!, input: ClientInput!): Client!
    deleteClient(id: ID!): Boolean!
    
    # Opérations sur chambres
    createChambre(input: ChambreInput!): Chambre!
    updateChambre(id: ID!, input: ChambreInput!): Chambre!
    deleteChambre(id: ID!): Boolean!
  }

  input ReservationInput {
    clientId: ID!
    chambreId: ID!
    dateDebut: Date!
    dateFin: Date!
    preferences: String
  }

  input ClientInput {
    nom: String!
    prenom: String!
    email: String!
    telephone: String
  }

  input ChambreInput {
    type: TypeChambre!
    prix: Float!
    numero: String!
    etage: Int!
    description: String
  }
`;

// Configuration de la source de données MySQL
const dataSource = new MySqlDataSource({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  database: process.env.DB_NAME || 'hotel_reservation',
  username: process.env.DB_USER || 'hotel_user',
  password: process.env.DB_PASSWORD || 'hotel_password',
  logging: true,
  synchronize: false,
});

// Resolvers GraphQL
const resolvers = {
  Query: {
    reservation: async (_, { id }) => {
      const result = await dataSource.query(
        'SELECT r.*, c.nom as client_nom, c.prenom as client_prenom, ' +
        'ch.numero as chambre_numero, ch.type as chambre_type ' +
        'FROM reservation r JOIN client c ON r.client_id = c.id ' +
        'JOIN chambre ch ON r.chambre_id = ch.id WHERE r.id = ?',
        [id]
      );
      return result[0];
    },

    reservations: async () => {
      return await dataSource.query('SELECT * FROM reservation ORDER BY created_at DESC');
    },

    reservationsByClient: async (_, { clientId }) => {
      return await dataSource.query(
        'SELECT r.*, c.nom as client_nom, c.prenom as client_prenom ' +
        'FROM reservation r JOIN client c ON r.client_id = c.id ' +
        'WHERE r.client_id = ? ORDER BY r.created_at DESC',
        [clientId]
      );
    },

    reservationsByDate: async (_, { dateDebut, dateFin }) => {
      return await dataSource.query(
        'SELECT r.*, c.nom as client_nom, c.prenom as client_prenom ' +
        'FROM reservation r JOIN client c ON r.client_id = c.id ' +
        'WHERE r.date_debut >= ? AND r.date_fin <= ? ORDER BY r.created_at DESC',
        [dateDebut, dateFin]
      );
    },

    client: async (_, { id }) => {
      const result = await dataSource.query('SELECT * FROM client WHERE id = ?', [id]);
      return result[0];
    },

    clients: async () => {
      return await dataSource.query('SELECT * FROM client ORDER BY created_at DESC');
    },

    chambre: async (_, { id }) => {
      const result = await dataSource.query('SELECT * FROM chambre WHERE id = ?', [id]);
      return result[0];
    },

    chambres: async (_, { disponible }) => {
      let query = 'SELECT * FROM chambre';
      if (disponible !== undefined) {
        query += ' WHERE disponible = ?';
      }
      query += ' ORDER BY created_at DESC';
      return await dataSource.query(query, disponible ? [disponible] : []);
    },

    performanceMetrics: async (_, { from, to }) => {
      // Simuler des métriques de performance
      const apiTypes = ['REST', 'SOAP', 'GraphQL', 'gRPC'];
      const operations = ['create', 'read', 'update', 'delete'];
      const metrics = [];
      
      for (const apiType of apiTypes) {
        for (const operation of operations) {
          for (let i = 0; i < 10; i++) {
            metrics.push({
              timestamp: new Date().toISOString(),
              apiType,
              operation,
              responseTime: Math.floor(Math.random() * 200) + 50,
              requestSize: Math.floor(Math.random() * 1000) + 100,
              cpuUsage: Math.random() * 80 + 10,
              memoryUsage: Math.random() * 512 + 128,
            });
          }
        }
      }
      
      return metrics.filter(m => {
        const timestamp = new Date(m.timestamp);
        return timestamp >= new Date(from) && timestamp <= new Date(to);
      });
    },

    performanceTest: async (_, { size }) => {
      // Générer des données de test selon la taille
      const testData = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. '.repeat(size * 20);
      return `Performance test data (${size}KB): ${testData.substring(0, Math.min(100, testData.length))}...`;
    },
  },

  Mutation: {
    createReservation: async (_, { input }) => {
      const { clientId, chambreId, dateDebut, dateFin, preferences } = input;
      
      // Calculer le prix total
      const chambre = await dataSource.query('SELECT prix FROM chambre WHERE id = ?', [chambreId]);
      const prixParNuit = chambre[0]?.prix || 0;
      const nbNuits = Math.ceil((new Date(dateFin) - new Date(dateDebut)) / (1000 * 60 * 60 * 24));
      const prixTotal = prixParNuit * nbNuits;
      
      const result = await dataSource.query(
        'INSERT INTO reservation (client_id, chambre_id, date_debut, date_fin, preferences, statut, prix_total) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [clientId, chambreId, dateDebut, dateFin, preferences || null, 'EN_ATTENTE', prixTotal]
      );
      
      return { id: result.insertId, ...input, prixTotal, statut: 'EN_ATTENTE' };
    },

    updateReservation: async (_, { id, input }) => {
      const { clientId, chambreId, dateDebut, dateFin, preferences } = input;
      
      await dataSource.query(
        'UPDATE reservation SET client_id = ?, chambre_id = ?, date_debut = ?, date_fin = ?, preferences = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [clientId, chambreId, dateDebut, dateFin, preferences, id]
      );
      
      return { id, ...input };
    },

    deleteReservation: async (_, { id }) => {
      await dataSource.query('DELETE FROM reservation WHERE id = ?', [id]);
      return true;
    },

    createClient: async (_, { input }) => {
      const { nom, prenom, email, telephone } = input;
      
      const result = await dataSource.query(
        'INSERT INTO client (nom, prenom, email, telephone) VALUES (?, ?, ?, ?)',
        [nom, prenom, email, telephone]
      );
      
      return { id: result.insertId, ...input };
    },

    updateClient: async (_, { id, input }) => {
      const { nom, prenom, email, telephone } = input;
      
      await dataSource.query(
        'UPDATE client SET nom = ?, prenom = ?, email = ?, telephone = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [nom, prenom, email, telephone, id]
      );
      
      return { id, ...input };
    },

    deleteClient: async (_, { id }) => {
      await dataSource.query('DELETE FROM client WHERE id = ?', [id]);
      return true;
    },

    createChambre: async (_, { input }) => {
      const { type, prix, numero, etage, description } = input;
      
      const result = await dataSource.query(
        'INSERT INTO chambre (type, prix, numero, etage, description, disponible) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [type, prix, numero, etage, description, true]
      );
      
      return { id: result.insertId, ...input, disponible: true };
    },

    updateChambre: async (_, { id, input }) => {
      const { type, prix, numero, etage, description } = input;
      
      await dataSource.query(
        'UPDATE chambre SET type = ?, prix = ?, numero = ?, etage = ?, description = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [type, prix, numero, etage, description, id]
      );
      
      return { id, ...input };
    },

    deleteChambre: async (_, { id }) => {
      await dataSource.query('DELETE FROM chambre WHERE id = ?', [id]);
      return true;
    },
  },
};

// Configuration du serveur Express
const app = express();
app.use('/graphql', (req, res, next) => {
  const start = Date.now();
  next();
});

app.use((req, res, next) => {
  const end = Date.now();
  console.log(`${req.method} ${req.path} - ${end - start}ms`);
  next();
});

// Créer le schéma exécutable
const schema = makeExecutableSchema({
  typeDefs,
  resolvers,
});

// Configuration Apollo Server
const server = new ApolloServer({
  schema,
  context: ({ req }) => ({ dataSource, req }),
  introspection: true,
  playground: true,
  plugins: [
    // Plugin pour le monitoring
    {
      requestDidStart() {
        console.log(`🚀 GraphQL Request started: ${new Date().toISOString()}`);
      },
      requestDidEnd({ request }) {
        console.log(`✅ GraphQL Request completed: ${new Date().toISOString()}`);
      },
    },
  ],
});

// Lancer le serveur
const httpServer = createServer(app);

server.listen({ port: process.env.PORT || 4000, httpServer }, () => {
  console.log("=".repeat(80));
  console.log("🔮 HOTEL RESERVATION GRAPHQL API - ÉTUDE DE CAS PERFORMANCE");
  console.log("=".repeat(80));
  console.log("📊 Playground: http://localhost:4000/graphql");
  console.log("🔍 Health Check: http://localhost:4000/health");
  console.log("📈 Metrics: http://localhost:4000/metrics");
  console.log("⚡ Prête pour les tests de performance !");
  console.log("=".repeat(80));
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
  });
});

// Metrics endpoint pour Prometheus
app.get('/metrics', (req, res) => {
  res.set('Content-Type', 'text/plain');
  res.send('# HELP graphql_requests_total Total number of GraphQL requests processed\n' +
            '# HELP graphql_request_duration_seconds Duration of GraphQL request processing in seconds\n' +
            'graphql_requests_total{method="GET"} 0\n' +
            'graphql_requests_total{method="POST"} 0\n' +
            'graphql_request_duration_seconds{quantile="0.5"} 0\n' +
            'graphql_request_duration_seconds{quantile="0.9"} 0\n' +
            'graphql_request_duration_seconds{quantile="0.99"} 0\n');
});
