/**
 * Página Serviços
 * 
 * Página que apresenta os serviços oferecidos pelo Alô Central.
 * 
 * @component
 */

import React from 'react';
import '../styles/pages.css';

const Servicos = () => {
  const services = [
    {
      icon: '💻',
      title: 'Manutenção de Hardware',
      description: 'Reparo e manutenção de componentes físicos do computador',
      items: [
        'Troca de HD, SSD, RAM e fonte de energia',
        'Limpeza interna e troca de pasta térmica',
        'Reparo de monitores, teclados e mouses',
        'Montagem e desmontagem de equipamentos',
        'Diagnóstico completo de hardware'
      ]
    },
    {
      icon: '🖥️',
      title: 'Manutenção de Software',
      description: 'Instalação, configuração e correção de problemas de software',
      items: [
        'Instalação e atualização de programas',
        'Formatação e reinstalação de sistemas operacionais',
        'Remoção de vírus e malware',
        'Configuração de redes e drivers',
        'Otimização e correção de erros do sistema'
      ]
    },
    {
      icon: '🔒',
      title: 'Segurança e Backup',
      description: 'Proteção de dados e prevenção de perdas',
      items: [
        'Configuração de antivírus e firewall',
        'Backup e recuperação de dados',
        'Proteção contra ransomware',
        'Auditoria de segurança',
        'Plano de contingência'
      ]
    },
    {
      icon: '🌐',
      title: 'Suporte Remoto',
      description: 'Atendimento rápido sem necessidade de deslocamento',
      items: [
        'Acesso remoto seguro',
        'Resolução de problemas em tempo real',
        'Suporte via chat e telefone',
        'Monitoramento proativo',
        'Atendimento 24/7'
      ]
    }
  ];

  return (
    <div className="page-container">
      <div className="page-content">
        <section className="hero-section">
          <h1 className="page-title">Nossos Serviços</h1>
          <p className="page-subtitle">
            Soluções completas em suporte técnico para hardware e software
          </p>
        </section>

        <section className="content-section">
          <div className="services-grid">
            {services.map((service, index) => (
              <div key={index} className="service-card">
                <div className="service-icon">{service.icon}</div>
                <h3>{service.title}</h3>
                <p className="service-description">{service.description}</p>
                <ul className="service-items">
                  {service.items.map((item, itemIndex) => (
                    <li key={itemIndex}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="card cta-card">
            <h2>Precisa de Suporte?</h2>
            <p>
              Entre em contato conosco ou abra um chamado diretamente no sistema.
              Nossa equipe está pronta para ajudar você!
            </p>
            <div className="cta-buttons">
              <a href="/contato" className="btn btn-primary">
                Entre em Contato
              </a>
              <a href="/" className="btn btn-secondary">
                Abrir Chamado
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Servicos;

