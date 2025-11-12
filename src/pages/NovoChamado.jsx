import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useChamados } from '../context/ChamadosContext';
import { Toast } from '../utils/toast';
import '../styles/components.css';

const NovoChamado = () => {
  const { createChamado } = useChamados();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    tipoServico: '',
    prioridade: 'média',
    descricao: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.tipoServico || !formData.descricao) {
      Toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    const novoChamado = createChamado(
      formData.tipoServico,
      formData.descricao,
      formData.prioridade
    );

    if (novoChamado) {
      // Navegar imediatamente após sucesso
      navigate('/dashboard');
    }
  };

  return (
    <div className="fade-in">
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Abrir Novo Chamado Técnico</h2>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="tipoServico">Tipo de Serviço *</label>
            <select
              id="tipoServico"
              value={formData.tipoServico}
              onChange={(e) => setFormData({ ...formData, tipoServico: e.target.value })}
              required
            >
              <option value="">Selecione o tipo</option>
              <optgroup label="Hardware">
                <option value="Hardware - Troca de Componentes">Troca de Componentes (HD, SSD, RAM, Fonte)</option>
                <option value="Hardware - Limpeza e Manutenção">Limpeza e Manutenção Interna</option>
                <option value="Hardware - Reparo de Equipamentos">Reparo de Equipamentos (Monitor, Teclado, Mouse)</option>
                <option value="Hardware - Montagem/Desmontagem">Montagem/Desmontagem de Computadores</option>
                <option value="Hardware - Diagnóstico">Diagnóstico de Hardware</option>
              </optgroup>
              <optgroup label="Software">
                <option value="Software - Instalação/Atualização">Instalação/Atualização de Programas</option>
                <option value="Software - Formatação e Sistema">Formatação e Reinstalação de Sistema</option>
                <option value="Software - Remoção de Vírus">Remoção de Vírus e Malware</option>
                <option value="Software - Configuração de Rede">Configuração de Rede e Drivers</option>
                <option value="Software - Otimização">Otimização e Correção de Erros</option>
              </optgroup>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="prioridade">Prioridade *</label>
            <select
              id="prioridade"
              value={formData.prioridade}
              onChange={(e) => setFormData({ ...formData, prioridade: e.target.value })}
              required
            >
              <option value="baixa">Baixa</option>
              <option value="média">Média</option>
              <option value="alta">Alta</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="descricao">Descrição Detalhada do Problema *</label>
            <textarea
              id="descricao"
              value={formData.descricao}
              onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
              required
              placeholder="Descreva detalhadamente o problema técnico..."
            />
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
            <button type="submit" className="btn btn-primary">
              Registrar Chamado
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/dashboard')}
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NovoChamado;

