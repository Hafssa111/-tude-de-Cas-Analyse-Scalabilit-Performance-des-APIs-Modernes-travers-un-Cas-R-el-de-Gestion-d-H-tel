import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Button, Badge, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';

function Home() {
  const [apiStatus, setApiStatus] = useState({
    rest: 'checking',
    soap: 'checking',
    graphql: 'checking',
    grpc: 'checking'
  });

  useEffect(() => {
    // Vérifier le statut des APIs
    checkApiStatus();
    const interval = setInterval(checkApiStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  const checkApiStatus = async () => {
    try {
      // Vérifier API REST
      const restResponse = await fetch('http://localhost:8080/actuator/health');
      setApiStatus(prev => ({ ...prev, rest: restResponse.ok ? 'online' : 'offline' }));

      // Vérifier API SOAP
      const soapResponse = await fetch('http://localhost:8081/hotel-reservation?wsdl');
      setApiStatus(prev => ({ ...prev, soap: soapResponse.ok ? 'online' : 'offline' }));

      // Vérifier API GraphQL
      const graphqlResponse = await fetch('http://localhost:4000/graphql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: '{ __typename }' })
      });
      setApiStatus(prev => ({ ...prev, graphql: graphqlResponse.ok ? 'online' : 'offline' }));

      // Vérifier API gRPC (simulation)
      setApiStatus(prev => ({ ...prev, grpc: 'simulated' }));
    } catch (error) {
      console.error('Erreur vérification API:', error);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'online':
        return <Badge bg="success">En ligne</Badge>;
      case 'offline':
        return <Badge bg="danger">Hors ligne</Badge>;
      case 'simulated':
        return <Badge bg="warning">Simulé</Badge>;
      default:
        return <Badge bg="secondary">Vérification...</Badge>;
    }
  };

  return (
    <div className="home">
      {/* Alertes d'information */}
      <Alert variant="info" className="mb-4">
        🎯 <strong>Objectif de l'étude:</strong> Comparer les performances de REST, SOAP, GraphQL et gRPC
        dans un scénario réel de gestion de réservations hôtelières.
      </Alert>

      <Alert variant="success" className="mb-4">
        🚀 <strong>Prêt à tester:</strong> Utilisez les menus pour tester chaque API et comparer les performances.
      </Alert>

      {/* Cartes de statut des APIs */}
      <h2 className="mb-4">📡 Statut des Services</h2>
      <Row className="mb-5">
        <Col md={3} className="mb-3">
          <Card className="h-100">
            <Card.Header className="d-flex justify-content-between align-items-center">
              <span>🌐 REST API</span>
              {getStatusBadge(apiStatus.rest)}
            </Card.Header>
            <Card.Body>
              <Card.Title>Spring Boot</Card.Title>
              <Card.Text>
                Port: 8080<br/>
                Documentation: <a href="http://localhost:8080/swagger-ui.html" target="_blank">Swagger UI</a>
              </Card.Text>
              <Button 
                variant="primary" 
                href="http://localhost:8080/api/reservations" 
                target="_blank"
                className="w-100"
              >
                Tester API
              </Button>
            </Card.Body>
          </Card>
        </Col>

        <Col md={3} className="mb-3">
          <Card className="h-100">
            <Card.Header className="d-flex justify-content-between align-items-center">
              <span>🧼 SOAP API</span>
              {getStatusBadge(apiStatus.soap)}
            </Card.Header>
            <Card.Body>
              <Card.Title>Apache CXF</Card.Title>
              <Card.Text>
                Port: 8081<br/>
                WSDL: <a href="http://localhost:8081/hotel-reservation?wsdl" target="_blank">Voir WSDL</a>
              </Card.Text>
              <Button 
                variant="primary" 
                href="http://localhost:8081" 
                target="_blank"
                className="w-100"
              >
                Tester API
              </Button>
            </Card.Body>
          </Card>
        </Col>

        <Col md={3} className="mb-3">
          <Card className="h-100">
            <Card.Header className="d-flex justify-content-between align-items-center">
              <span>🔮 GraphQL API</span>
              {getStatusBadge(apiStatus.graphql)}
            </Card.Header>
            <Card.Body>
              <Card.Title>Apollo Server</Card.Title>
              <Card.Text>
                Port: 4000<br/>
                Playground: <a href="http://localhost:4000/graphql" target="_blank">GraphQL Playground</a>
              </Card.Text>
              <Button 
                variant="primary" 
                href="http://localhost:4000/graphql" 
                target="_blank"
                className="w-100"
              >
                Tester API
              </Button>
            </Card.Body>
          </Card>
        </Col>

        <Col md={3} className="mb-3">
          <Card className="h-100">
            <Card.Header className="d-flex justify-content-between align-items-center">
              <span>⚡ gRPC API</span>
              {getStatusBadge(apiStatus.grpc)}
            </Card.Header>
            <Card.Body>
              <Card.Title>Java gRPC</Card.Title>
              <Card.Text>
                Port: 50051<br/>
                Protocol: HTTP/2 + Protobuf
              </Card.Text>
              <Button 
                variant="primary" 
                disabled
                className="w-100"
                title="Nécessite un client gRPC"
              >
                Tester API
              </Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Actions rapides */}
      <h2 className="mb-4">⚡ Actions Rapides</h2>
      <Row className="mb-5">
        <Col md={3} className="mb-3">
          <Card>
            <Card.Body className="text-center">
              <h4>📋 Réservations</h4>
              <p>Lister toutes les réservations</p>
              <Button as={Link} to="/reservations" variant="outline-primary" className="w-100">
                Voir Réservations
              </Button>
            </Card.Body>
          </Card>
        </Col>

        <Col md={3} className="mb-3">
          <Card>
            <Card.Body className="text-center">
              <h4>➕ Créer</h4>
              <p>Nouvelle réservation</p>
              <Button as={Link} to="/create" variant="outline-success" className="w-100">
                Créer Réservation
              </Button>
            </Card.Body>
          </Card>
        </Col>

        <Col md={3} className="mb-3">
          <Card>
            <Card.Body className="text-center">
              <h4>📊 Performance</h4>
              <p>Comparer les APIs</p>
              <Button as={Link} to="/performance" variant="outline-info" className="w-100">
                Voir Performance
              </Button>
            </Card.Body>
          </Card>
        </Col>

        <Col md={3} className="mb-3">
          <Card>
            <Card.Body className="text-center">
              <h4>🧪 Test APIs</h4>
              <p>Tests de charge</p>
              <Button as={Link} to="/test" variant="outline-warning" className="w-100">
                Lancer Tests
              </Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Informations de monitoring */}
      <h2 className="mb-4">📈 Monitoring</h2>
      <Row>
        <Col md={4} className="mb-3">
          <Card>
            <Card.Header>📊 Grafana</Card.Header>
            <Card.Body>
              <Card.Text>
                Tableaux de bord de performance en temps réel
              </Card.Text>
              <Button 
                variant="primary" 
                href="http://localhost:3001" 
                target="_blank"
                className="w-100"
              >
                Ouvrir Grafana
              </Button>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4} className="mb-3">
          <Card>
            <Card.Header>🔍 Prometheus</Card.Header>
            <Card.Body>
              <Card.Text>
                Métriques et alertes
              </Card.Text>
              <Button 
                variant="primary" 
                href="http://localhost:9090" 
                target="_blank"
                className="w-100"
              >
                Ouvrir Prometheus
              </Button>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4} className="mb-3">
          <Card>
            <Card.Header>🔎 Jaeger</Card.Header>
            <Card.Body>
              <Card.Text>
                Tracing distribué
              </Card.Text>
              <Button 
                variant="primary" 
                href="http://localhost:16686" 
                target="_blank"
                className="w-100"
              >
                Ouvrir Jaeger
              </Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default Home;
