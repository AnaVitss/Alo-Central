/**
 * Hero Section Component
 * 
 * Seção principal (hero) da página inicial, apresentando o Alô Central
 * de forma profissional e atraente.
 * 
 * @component
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/hero.css';

const HeroSection = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  /**
   * Manipula o clique no botão CTA
   * Redireciona para login/cadastro ou para criar chamado se já estiver logado
   */
  const handleCTAClick = () => {
    if (user) {
      // Se já estiver logado, redireciona para criar chamado ou dashboard
      if (user.type === 'solicitante') {
        navigate('/novo-chamado');
      } else {
        navigate('/dashboard');
      }
    } else {
      // Se não estiver logado, scroll para o formulário de login
      const loginSection = document.getElementById('login-section');
      if (loginSection) {
        loginSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        // Se não encontrar a seção, apenas navega para a página
        navigate('/');
      }
    }
  };

  return (
    <section className="hero-section">
      <div className="hero-container">
        <div className="hero-content">
          {/* Texto Principal */}
          <div className="hero-text">
            <h1 className="hero-title">
              Soluções rápidas e seguras em suporte técnico
            </h1>
            <p className="hero-subtitle">
              A Alô Central oferece assistência técnica especializada para empresas e residências,
              com atendimento ágil e confiável. Conectamos você aos melhores técnicos em hardware e software.
            </p>
            
            {/* Botões de Ação */}
            <div className="hero-actions">
              <button 
                className="hero-btn hero-btn-primary"
                onClick={handleCTAClick}
                aria-label="Solicitar atendimento"
              >
                {user ? 'Abrir Chamado' : 'Solicitar Atendimento'}
              </button>
              <a 
                href="/sobre" 
                className="hero-btn hero-btn-secondary"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/sobre');
                }}
              >
                Saiba Mais
              </a>
            </div>

            {/* Estatísticas ou Destaques */}
            <div className="hero-features">
              <div className="hero-feature">
                <span className="feature-icon">⚡</span>
                <span className="feature-text">Atendimento Rápido</span>
              </div>
              <div className="hero-feature">
                <span className="feature-icon">🔒</span>
                <span className="feature-text">100% Seguro</span>
              </div>
              <div className="hero-feature">
                <span className="feature-icon">👨‍💻</span>
                <span className="feature-text">Técnicos Certificados</span>
              </div>
            </div>
          </div>

          {/* Imagem/Ilustração */}
          <div className="hero-image">
            <div className="hero-illustration">
              {/* Ilustração com ícones de tecnologia */}
              <div className="tech-icon tech-icon-1">💻</div>
              <div className="tech-icon tech-icon-2">🖥️</div>
              <div className="tech-icon tech-icon-3">📱</div>
              <div className="tech-icon tech-icon-4">🔧</div>
              <div className="tech-icon tech-icon-5">⚙️</div>
              <div className="tech-icon tech-icon-6">🛠️</div>
              
              {/* Círculo central com gradiente */}
              <div className="hero-circle"></div>
              
              {/* Elementos decorativos */}
              <div className="hero-decoration hero-decoration-1"></div>
              <div className="hero-decoration hero-decoration-2"></div>
              <div className="hero-decoration hero-decoration-3"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Onda decorativa no final */}
      <div className="hero-wave">
        <svg viewBox="0 0 1200 120" preserveAspectRatio="none">
          <path d="M0,0 C150,100 350,0 500,50 C650,100 850,0 1000,50 L1200,0 L1200,120 L0,120 Z" fill="currentColor"></path>
        </svg>
      </div>
    </section>
  );
};

export default HeroSection;

