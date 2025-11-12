/**
 * Página Contato
 * 
 * Página de contato com formulário e informações de contato.
 * 
 * @component
 */

import React, { useState } from 'react';
import { Toast } from '../utils/toast';
import '../styles/pages.css';

const Contato = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validação
    if (!formData.name || !formData.email || !formData.message) {
      Toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    // Simulação de envio
    Toast.success('Mensagem enviada com sucesso! Entraremos em contato em breve.');
    
    // Limpar formulário
    setFormData({
      name: '',
      email: '',
      phone: '',
      subject: '',
      message: ''
    });
  };

  return (
    <div className="page-container">
      <div className="page-content">
        <section className="hero-section">
          <h1 className="page-title">Entre em Contato</h1>
          <p className="page-subtitle">
            Estamos aqui para ajudar. Entre em contato conosco!
          </p>
        </section>

        <section className="content-section">
          <div className="contact-grid">
            {/* Informações de Contato */}
            <div className="contact-info">
              <div className="card">
                <h2>Informações de Contato</h2>
                <div className="contact-item">
                  <div className="contact-icon">📧</div>
                  <div>
                    <strong>E-mail</strong>
                    <p>contato@alocentral.com.br</p>
                  </div>
                </div>
                <div className="contact-item">
                  <div className="contact-icon">📞</div>
                  <div>
                    <strong>Telefone</strong>
                    <p>(11) 3456-7890</p>
                  </div>
                </div>
                <div className="contact-item">
                  <div className="contact-icon">📱</div>
                  <div>
                    <strong>WhatsApp</strong>
                    <p>(11) 98765-4321</p>
                  </div>
                </div>
                <div className="contact-item">
                  <div className="contact-icon">🕒</div>
                  <div>
                    <strong>Horário de Atendimento</strong>
                    <p>Segunda a Sexta: 8h às 18h<br />Sábado: 9h às 13h</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Formulário de Contato */}
            <div className="contact-form">
              <div className="card">
                <h2>Envie sua Mensagem</h2>
                <form onSubmit={handleSubmit}>
                  <div className="form-group">
                    <label htmlFor="name">Nome Completo *</label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      placeholder="Seu nome completo"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="email">E-mail *</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      placeholder="seu@email.com"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="phone">Telefone</label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="(11) 98765-4321"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="subject">Assunto</label>
                    <input
                      type="text"
                      id="subject"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      placeholder="Assunto da mensagem"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="message">Mensagem *</label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      required
                      rows="5"
                      placeholder="Descreva sua dúvida ou solicitação..."
                    ></textarea>
                  </div>

                  <button type="submit" className="btn btn-primary btn-block">
                    Enviar Mensagem
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Contato;

