/**
 * Layout Component
 * 
 * Componente de layout para páginas protegidas.
 * Inclui header interno e menu lateral específico para cada tipo de usuário.
 * 
 * @component
 */

import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/components.css';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getMenuItems = () => {
    if (!user) return [];

    if (user.type === 'solicitante') {
      return [
        { path: '/dashboard', label: 'Início', icon: '🏠' },
        { path: '/novo-chamado', label: 'Novo Chamado', icon: '➕' },
        { path: '/dashboard#chamados', label: 'Meus Chamados', icon: '📋' },
        { path: '/perfil', label: 'Meu Perfil', icon: '👤' }
      ];
    } else if (user.type === 'prestador') {
      return [
        { path: '/tecnico', label: 'Início', icon: '🏠' },
        { path: '/tecnico#chamados', label: 'Meus Chamados', icon: '📋' },
        { path: '/perfil', label: 'Meu Perfil', icon: '👤' }
      ];
    } else if (user.type === 'admin') {
      return [
        { path: '/admin', label: 'Início', icon: '🏠' },
        { path: '/admin#relatorios', label: 'Relatórios', icon: '📊' },
        { path: '/perfil', label: 'Meu Perfil', icon: '👤' }
      ];
    }

    return [];
  };

  const menuItems = getMenuItems();
  const currentPath = location.pathname;

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-content">
          <div className="header-left">
            <h1 className="header-logo">Alô Central</h1>
          </div>
          <div className="header-right">
            {user && (
              <>
                <div className="user-info">
                  <div className="user-avatar">
                    {user.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <span>{user.name || 'Usuário'}</span>
                </div>
                <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
                  Sair
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {user && menuItems.length > 0 && (
        <nav className="nav-menu">
          <ul className="nav-list">
            {menuItems.map((item, index) => (
              <li key={index} className="nav-item">
                <a
                  href={item.path}
                  className={`nav-link ${currentPath === item.path.split('#')[0] ? 'active' : ''}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(item.path);
                  }}
                >
                  <span>{item.icon}</span> {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <main className="main-container">
        {children}
      </main>
    </div>
  );
};

export default Layout;

