import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ChamadosProvider } from './context/ChamadosContext';
import Navbar from './components/Navbar';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import PageTransition from './components/PageTransition';
import './styles/transitions.css';

// Páginas
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import NovoChamado from './pages/NovoChamado';
import DetalheChamado from './pages/DetalheChamado';
import Tecnico from './pages/Tecnico';
import Admin from './pages/Admin';
import Perfil from './pages/Perfil';
import Sobre from './pages/Sobre';
import Servicos from './pages/Servicos';
import Contato from './pages/Contato';

function App() {
  return (
    <AuthProvider>
      <ChamadosProvider>
        <Navbar />
        <div className="navbar-spacer"></div>
        <PageTransition>
          <Routes>
          <Route path="/" element={<Login />} />
          
          {/* Rotas Públicas */}
          <Route path="/sobre" element={<Sobre />} />
          <Route path="/servicos" element={<Servicos />} />
          <Route path="/contato" element={<Contato />} />
          
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute requiredType="solicitante">
                <Layout>
                  <Dashboard />
                </Layout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/novo-chamado"
            element={
              <ProtectedRoute requiredType="solicitante">
                <Layout>
                  <NovoChamado />
                </Layout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/chamado/:id"
            element={
              <ProtectedRoute>
                <Layout>
                  <DetalheChamado />
                </Layout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/tecnico"
            element={
              <ProtectedRoute requiredType="prestador">
                <Layout>
                  <Tecnico />
                </Layout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/admin"
            element={
              <ProtectedRoute requiredType="admin">
                <Layout>
                  <Admin />
                </Layout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/perfil"
            element={
              <ProtectedRoute>
                <Layout>
                  <Perfil />
                </Layout>
              </ProtectedRoute>
            }
          />
          </Routes>
        </PageTransition>
      </ChamadosProvider>
    </AuthProvider>
  );
}

export default App;

