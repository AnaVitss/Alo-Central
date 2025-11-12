import React, { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { validarSessao } from '../utils/auth';

const ProtectedRoute = ({ children, requiredType = null }) => {
  const { user, loading } = useAuth();

  // Validar sessão no carregamento - não precisa de useEffect, já é feito pelo contexto

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh' 
      }}>
        <div>Carregando...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  // Mapear tipos para compatibilidade
  const tipoNormalizado = user.tipo === 'cliente' ? 'solicitante' : 
                          user.tipo === 'tecnico' ? 'prestador' : user.tipo;
  
  const requiredTypeNormalizado = requiredType === 'solicitante' ? 'cliente' :
                                  requiredType === 'prestador' ? 'tecnico' : requiredType;

  if (requiredType && user.tipo !== requiredTypeNormalizado && tipoNormalizado !== requiredType) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;

