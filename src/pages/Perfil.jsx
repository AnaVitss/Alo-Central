import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Toast } from '../utils/toast';
import { atualizarPerfilLogado, excluirUsuario } from '../utils/usuarios';
import '../styles/components.css';

const Perfil = () => {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    cpf: '',
    phone: '',
    address: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || user.nome || '',
        email: user.email || '',
        cpf: user.cpf || '',
        phone: user.phone || '',
        address: user.address || '',
        password: '',
        confirmPassword: ''
      });
    }
  }, [user]);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validar senha se fornecida
    if (formData.password) {
      if (formData.password.length < 4) {
        setErrors({ password: 'A senha deve ter no mínimo 4 caracteres' });
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        setErrors({ confirmPassword: 'As senhas não coincidem' });
        return;
      }
    }
    
    setErrors({});
    
    // Preparar dados para atualização
    const dadosAtualizacao = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      cpf: formData.cpf.trim(),
      phone: formData.phone.trim(),
      address: formData.address.trim()
    };
    
    // Adicionar senha apenas se fornecida
    if (formData.password) {
      dadosAtualizacao.password = formData.password;
    }
    
    // Usar módulo de usuários para atualizar
    if (atualizarPerfilLogado(dadosAtualizacao)) {
      // Atualizar contexto também
      updateUser(dadosAtualizacao);
      
      // Limpar campos de senha
      setFormData(prev => ({ ...prev, password: '', confirmPassword: '' }));
      
      Toast.success('Perfil atualizado com sucesso! ✅');
    }
  };

  const handleDeleteAccount = () => {
    if (!user) return;
    
    if (window.confirm('Tem certeza que deseja excluir sua conta?\n\nEsta ação não pode ser desfeita e todos os seus dados serão perdidos.')) {
      if (excluirUsuario(user.id)) {
        logout();
        navigate('/');
        Toast.info('Conta excluída com sucesso');
      }
    }
  };

  if (!user) {
    return <div>Carregando...</div>;
  }

  return (
    <div className="fade-in">
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Meu Perfil</h2>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Nome Completo</label>
            <input
              type="text"
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">E-mail</label>
            <input
              type="email"
              id="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
          </div>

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

          {(user?.type === 'prestador' || user?.tipo === 'tecnico') && user?.serviceType && (
            <div className="form-group">
              <label>Especialidade</label>
              <input type="text" value={user.serviceType} readOnly />
            </div>
          )}

          {/* Alterar Senha */}
          <div style={{ marginTop: '24px', paddingTop: '24px', borderTop: '1px solid var(--gray-200)' }}>
            <h3 style={{ marginBottom: '16px', fontSize: '1.1rem', fontWeight: '600' }}>
              Alterar Senha (opcional)
            </h3>
            
            <div className="form-group">
              <label htmlFor="password">Nova Senha</label>
              <input
                type="password"
                id="password"
                value={formData.password}
                onChange={(e) => {
                  setFormData({ ...formData, password: e.target.value });
                  setErrors({ ...errors, password: '' });
                }}
                className={errors.password ? 'error' : ''}
                placeholder="Deixe em branco para manter a senha atual"
              />
              {errors.password && <span className="error-message">{errors.password}</span>}
            </div>

            {formData.password && (
              <div className="form-group">
                <label htmlFor="confirmPassword">Confirmar Nova Senha</label>
                <input
                  type="password"
                  id="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={(e) => {
                    setFormData({ ...formData, confirmPassword: e.target.value });
                    setErrors({ ...errors, confirmPassword: '' });
                  }}
                  className={errors.confirmPassword ? 'error' : ''}
                />
                {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
            <button type="submit" className="btn btn-primary">
              Salvar Alterações
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={handleDeleteAccount}
            >
              Excluir Conta
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Perfil;

