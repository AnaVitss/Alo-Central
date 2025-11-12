/**
 * Modal para Criar/Editar Usuário
 * Modal profissional para gerenciar usuários
 */
import React, { useState, useEffect } from 'react';
import { Toast } from '../utils/toast';
import '../styles/modal.css';

const ModalUsuario = ({ isOpen, onClose, onSave, usuarioEditando }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    type: 'solicitante',
    cpf: '',
    phone: '',
    address: '',
    serviceType: ''
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      if (usuarioEditando) {
        // Modo edição
        setFormData({
          name: usuarioEditando.name || usuarioEditando.nome || '',
          email: usuarioEditando.email || '',
          password: '', // Não preencher senha
          type: usuarioEditando.type || usuarioEditando.tipo === 'cliente' ? 'solicitante' : 
                usuarioEditando.tipo === 'tecnico' ? 'prestador' : usuarioEditando.tipo || 'solicitante',
          cpf: usuarioEditando.cpf || '',
          phone: usuarioEditando.phone || '',
          address: usuarioEditando.address || '',
          serviceType: usuarioEditando.serviceType || ''
        });
      } else {
        // Modo criação
        setFormData({
          name: '',
          email: '',
          password: '',
          type: 'solicitante',
          cpf: '',
          phone: '',
          address: '',
          serviceType: ''
        });
      }
      setErrors({});
    }
  }, [isOpen, usuarioEditando]);

  const validate = () => {
    const newErrors = {};
    
    if (!formData.name || !formData.name.trim()) {
      newErrors.name = 'Nome é obrigatório';
    }
    
    if (!formData.email || !formData.email.trim()) {
      newErrors.email = 'E-mail é obrigatório';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'E-mail inválido';
    }
    
    if (!usuarioEditando && (!formData.password || formData.password.length < 4)) {
      newErrors.password = 'Senha deve ter no mínimo 4 caracteres';
    }
    
    if (formData.type === 'prestador' && !formData.serviceType) {
      newErrors.serviceType = 'Especialidade é obrigatória para técnicos';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validate()) {
      return;
    }
    
    // Preparar dados
    const dados = {
      name: formData.name.trim(),
      email: formData.email.toLowerCase().trim(),
      type: formData.type,
      cpf: formData.cpf.trim(),
      phone: formData.phone.trim(),
      address: formData.address.trim(),
      serviceType: formData.type === 'prestador' ? formData.serviceType : null
    };
    
    // Adicionar senha apenas se for criação ou se foi alterada
    if (!usuarioEditando || formData.password) {
      dados.password = formData.password;
    }
    
    onSave(dados);
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            {usuarioEditando ? 'Editar Usuário' : 'Novo Usuário'}
          </h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">
              Nome Completo <span className="required">*</span>
            </label>
            <input
              type="text"
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className={errors.name ? 'error' : ''}
              required
            />
            {errors.name && <span className="error-message">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="email">
              E-mail <span className="required">*</span>
            </label>
            <input
              type="email"
              id="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className={errors.email ? 'error' : ''}
              required
            />
            {errors.email && <span className="error-message">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="password">
              {usuarioEditando ? 'Nova Senha (deixe em branco para manter)' : 'Senha'} 
              {!usuarioEditando && <span className="required">*</span>}
            </label>
            <input
              type="password"
              id="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className={errors.password ? 'error' : ''}
              required={!usuarioEditando}
              placeholder={usuarioEditando ? 'Deixe em branco para manter a senha atual' : ''}
            />
            {errors.password && <span className="error-message">{errors.password}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="type">
              Tipo de Usuário <span className="required">*</span>
            </label>
            <select
              id="type"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value, serviceType: '' })}
              required
            >
              <option value="solicitante">Solicitante (Cliente)</option>
              <option value="prestador">Prestador (Técnico)</option>
              <option value="admin">Administrador</option>
            </select>
          </div>

          {formData.type === 'prestador' && (
            <div className="form-group">
              <label htmlFor="serviceType">
                Especialidade <span className="required">*</span>
              </label>
              <select
                id="serviceType"
                value={formData.serviceType}
                onChange={(e) => setFormData({ ...formData, serviceType: e.target.value })}
                className={errors.serviceType ? 'error' : ''}
                required={formData.type === 'prestador'}
              >
                <option value="">Selecione a especialidade</option>
                <option value="Hardware - Diagnóstico">Hardware - Diagnóstico</option>
                <option value="Hardware - Reparo">Hardware - Reparo</option>
                <option value="Hardware - Manutenção">Hardware - Manutenção</option>
                <option value="Software - Instalação">Software - Instalação</option>
                <option value="Software - Formatação">Software - Formatação</option>
                <option value="Software - Remoção de Vírus">Software - Remoção de Vírus</option>
              </select>
              {errors.serviceType && <span className="error-message">{errors.serviceType}</span>}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="cpf">CPF</label>
            <input
              type="text"
              id="cpf"
              value={formData.cpf}
              onChange={(e) => setFormData({ ...formData, cpf: e.target.value })}
              placeholder="000.000.000-00"
            />
          </div>

          <div className="form-group">
            <label htmlFor="phone">Telefone</label>
            <input
              type="text"
              id="phone"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="(11) 99999-9999"
            />
          </div>

          <div className="form-group">
            <label htmlFor="address">Endereço</label>
            <input
              type="text"
              id="address"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="Rua, Número, Bairro"
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary">
              {usuarioEditando ? 'Salvar Alterações' : 'Criar Usuário'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ModalUsuario;

