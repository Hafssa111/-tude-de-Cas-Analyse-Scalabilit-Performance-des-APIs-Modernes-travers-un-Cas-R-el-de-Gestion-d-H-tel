import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Container, Nav, Navbar, NavDropdown } from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

// Components
import Home from './components/Home';
import ReservationList from './components/ReservationList';
import ReservationForm from './components/ReservationForm';
import PerformanceComparison from './components/PerformanceComparison';
import ApiTest from './components/ApiTest';

// Services
import { restApiService } from './services/apiServices';
import { performanceMonitor } from './utils/performanceMonitor';

function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [stats, setStats] = useState({
    totalReservations: 0,
    averageResponseTime: 0,
    requestRate: 0
  });

  useEffect(() => {
    // Initialiser le monitoring des performances
    performanceMonitor.init();
    
    // Charger les statistiques initiales
    loadStatistics();
    
    // Rafraîchir les stats toutes les 5 secondes
    const interval = setInterval(loadStatistics, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadStatistics = async () => {
    try {
      const metrics = await restApiService.getMetrics();
      setStats(metrics);
    } catch (error) {
      console.error('Erreur de chargement des statistiques:', error);
    }
  };

  const handleTabChange = (tab) => {
    performanceMonitor.recordNavigation(tab);
    setActiveTab(tab);
  };

  return (
    <Router>
      <div className="App">
        <Navbar bg="dark" variant="dark" expand="lg">
          <Container>
            <Navbar.Brand href="/">
              🏨 Hôtel Reservation - Étude Performance
            </Navbar.Brand>
            <Navbar.Toggle aria-controls="basic-navbar-nav" />
            <Navbar.Collapse id="basic-navbar-nav">
              <Nav className="me-auto" onSelect={handleTabChange}>
                <Nav.Link eventKey="home">🏠 Accueil</Nav.Link>
                <Nav.Link eventKey="reservations">📋 Réservations</Nav.Link>
                <Nav.Link eventKey="create">➕ Créer</Nav.Link>
                <Nav.Link eventKey="performance">📊 Performance</Nav.Link>
                <Nav.Link eventKey="test">🧪 Test APIs</Nav.Link>
              </Nav>
              <NavDropdown title="⚙️ API Cible" id="basic-nav-dropdown">
                <NavDropdown.Item eventKey="rest">REST API</NavDropdown.Item>
                <NavDropdown.Item eventKey="soap">SOAP API</NavDropdown.Item>
                <NavDropdown.Item eventKey="graphql">GraphQL API</NavDropdown.Item>
                <NavDropdown.Item eventKey="grpc">gRPC API</NavDropdown.Item>
              </NavDropdown>
            </Navbar.Collapse>
          </Container>
        </Navbar>

        <Container fluid className="mt-4">
          {/* Barre de statistiques */}
          <div className="stats-bar bg-light p-3 mb-4 rounded">
            <div className="row text-center">
              <div className="col-md-4">
                <h5>📊 Total Réservations</h5>
                <h3 className="text-primary">{stats.totalReservations}</h3>
              </div>
              <div className="col-md-4">
                <h5>⚡ Temps Réponse Moyen</h5>
                <h3 className="text-success">{stats.averageResponseTime}ms</h3>
              </div>
              <div className="col-md-4">
                <h5>🔄 Débit (req/s)</h5>
                <h3 className="text-info">{stats.requestRate}</h3>
              </div>
            </div>
          </div>

          {/* Routes principales */}
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/reservations" element={<ReservationList />} />
            <Route path="/create" element={<ReservationForm />} />
            <Route path="/performance" element={<PerformanceComparison />} />
            <Route path="/test" element={<ApiTest />} />
          </Routes>
        </Container>

        {/* Footer */}
        <footer className="bg-dark text-light text-center p-3 mt-5">
          <Container>
            <p className="mb-0">
              🏨 Étude de Cas : Analyse Scalabilité/Performance des APIs Modernes
            </p>
            <small className="text-muted">
              Comparaison REST • SOAP • GraphQL • gRPC
            </small>
          </Container>
        </footer>
      </div>
    </Router>
  );
}

export default App;
