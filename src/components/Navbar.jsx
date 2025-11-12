/**
 * Navbar Component
 * 
 * Componente de navegação moderna e responsiva para o sistema Alô Central.
 * Inclui logo, menu de navegação, botões de autenticação e menu hambúrguer para mobile.
 * 
 * @component
 * @example
 * <Navbar />
 */

import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  /**
   * Efeito para detectar scroll da página e aplicar estilo à navbar
   */
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      setIsScrolled(scrollTop > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  /**
   * Fecha o menu mobile quando a rota muda
   */
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  /**
   * Manipula o logout do usuário
   */
  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMobileMenuOpen(false);
  };

  /**
   * Alterna o menu mobile
   */
  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  /**
   * Links do menu de navegação
   */
  const navLinks = [
    { path: '/', label: 'Início', showWhenLoggedIn: true },
    { path: '/sobre', label: 'Sobre', showWhenLoggedIn: true },
    { path: '/servicos', label: 'Serviços', showWhenLoggedIn: true },
    { path: '/contato', label: 'Contato', showWhenLoggedIn: true },
  ];

  /**
   * Determina qual dashboard mostrar baseado no tipo de usuário
   */
  const getDashboardPath = () => {
    if (!user) return '/';
    switch (user.type) {
      case 'solicitante':
        return '/dashboard';
      case 'prestador':
        return '/tecnico';
      case 'admin':
        return '/admin';
      default:
        return '/';
    }
  };

  return (
    <nav className={`navbar ${isScrolled ? 'navbar-scrolled' : ''}`}>
      <div className="navbar-container">
        {/* Logo e Slogan */}
        <Link to="/" className="navbar-brand" onClick={() => setIsMobileMenuOpen(false)}>
          <div className="navbar-logo">
            <span className="logo-icon">📞</span>
            <div className="logo-text">
              <span className="logo-title">ALÔ CENTRAL</span>
              <span className="logo-slogan">Suporte técnico inteligente para o seu negócio</span>
            </div>
          </div>
        </Link>

        {/* Menu Desktop */}
        <ul className="navbar-menu">
          {navLinks.map((link) => {
            // Se o usuário estiver logado, ajusta o link "Início" para o dashboard correto
            const linkPath = link.path === '/' && user ? getDashboardPath() : link.path;
            const isActive = location.pathname === linkPath;

            return (
              <li key={link.path} className="navbar-item">
                <Link
                  to={linkPath}
                  className={`navbar-link ${isActive ? 'active' : ''}`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Botões de Autenticação / Perfil */}
        <div className="navbar-actions">
          {user ? (
            <>
              <Link
                to="/perfil"
                className="navbar-btn navbar-btn-profile"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <span className="user-avatar-small">
                  {user.name?.charAt(0).toUpperCase() || 'U'}
                </span>
                <span className="user-name">{user.name || 'Perfil'}</span>
              </Link>
              <button
                className="navbar-btn navbar-btn-logout"
                onClick={handleLogout}
                aria-label="Sair"
              >
                Sair
              </button>
            </>
          ) : (
            <>
              <Link
                to="/"
                className="navbar-btn navbar-btn-login"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Login
              </Link>
              <Link
                to="/"
                className="navbar-btn navbar-btn-register"
                onClick={(e) => {
                  e.preventDefault();
                  setIsMobileMenuOpen(false);
                  // Scroll para a seção de cadastro na página de login
                  navigate('/', { state: { showRegister: true } });
                }}
              >
                Cadastro
              </Link>
            </>
          )}
        </div>

        {/* Botão Hambúrguer (Mobile) */}
        <button
          className={`navbar-toggle ${isMobileMenuOpen ? 'active' : ''}`}
          onClick={toggleMobileMenu}
          aria-label="Toggle menu"
          aria-expanded={isMobileMenuOpen}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>

      {/* Menu Mobile */}
      <div className={`navbar-mobile ${isMobileMenuOpen ? 'open' : ''}`}>
        <ul className="navbar-mobile-menu">
          {navLinks.map((link) => {
            const linkPath = link.path === '/' && user ? getDashboardPath() : link.path;
            const isActive = location.pathname === linkPath;

            return (
              <li key={link.path} className="navbar-mobile-item">
                <Link
                  to={linkPath}
                  className={`navbar-mobile-link ${isActive ? 'active' : ''}`}
                  onClick={toggleMobileMenu}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="navbar-mobile-actions">
          {user ? (
            <>
              <Link
                to="/perfil"
                className="navbar-mobile-btn navbar-mobile-btn-profile"
                onClick={toggleMobileMenu}
              >
                <span className="user-avatar-small">
                  {user.name?.charAt(0).toUpperCase() || 'U'}
                </span>
                {user.name || 'Perfil'}
              </Link>
              <button
                className="navbar-mobile-btn navbar-mobile-btn-logout"
                onClick={handleLogout}
              >
                Sair
              </button>
            </>
          ) : (
            <>
              <Link
                to="/"
                className="navbar-mobile-btn navbar-mobile-btn-login"
                onClick={toggleMobileMenu}
              >
                Login
              </Link>
              <Link
                to="/"
                className="navbar-mobile-btn navbar-mobile-btn-register"
                onClick={(e) => {
                  e.preventDefault();
                  toggleMobileMenu();
                  navigate('/', { state: { showRegister: true } });
                }}
              >
                Cadastro
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

