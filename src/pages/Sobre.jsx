/**
 * Página Sobre
 * 
 * Página informativa sobre o sistema Alô Central.
 * 
 * @component
 */

import React from 'react';
import '../styles/pages.css';

const Sobre = () => {
  return (
    <div className="page-container">
      <div className="page-content">
        <section className="hero-section">
          <h1 className="page-title">Sobre o Alô Central</h1>
          <p className="page-subtitle">
            Suporte técnico inteligente para o seu negócio
          </p>
        </section>

        <section className="content-section">
          <div className="card">
            <h2>Nossa Missão</h2>
            <p>
              O Alô Central é uma plataforma moderna e eficiente para gestão de chamados técnicos,
              conectando clientes que precisam de suporte com técnicos especializados em hardware e software.
              Nossa missão é simplificar o processo de solicitação e atendimento de chamados técnicos,
              proporcionando uma experiência rápida, segura e profissional.
            </p>
          </div>

          <div className="card">
            <h2>Como Funciona</h2>
            <div className="features-grid">
              <div className="feature-item">
                <div className="feature-icon">📞</div>
                <h3>Solicitação</h3>
                <p>Cliente abre um chamado descrevendo o problema técnico</p>
              </div>
              <div className="feature-item">
                <div className="feature-icon">👨‍💻</div>
                <h3>Atribuição</h3>
                <p>Técnico especializado aceita e assume o chamado</p>
              </div>
              <div className="feature-item">
                <div className="feature-icon">🔧</div>
                <h3>Atendimento</h3>
                <p>Problema é resolvido com acompanhamento em tempo real</p>
              </div>
              <div className="feature-item">
                <div className="feature-icon">✅</div>
                <h3>Conclusão</h3>
                <p>Chamado finalizado com feedback e avaliação</p>
              </div>
            </div>
          </div>

          <div className="card">
            <h2>Nossos Valores</h2>
            <ul className="values-list">
              <li>✅ <strong>Eficiência:</strong> Resolução rápida e eficaz dos problemas</li>
              <li>✅ <strong>Qualidade:</strong> Técnicos especializados e certificados</li>
              <li>✅ <strong>Transparência:</strong> Acompanhamento completo do processo</li>
              <li>✅ <strong>Inovação:</strong> Tecnologia de ponta para melhor experiência</li>
              <li>✅ <strong>Confiança:</strong> Segurança e privacidade dos dados</li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Sobre;

