/**
 * Modal para Gerenciar Preço Fixo
 * 
 * Modal para criar ou editar preços fixos (apenas Admin).
 * 
 * @component
 */

import React, { useState, useEffect } from 'react';
import { Toast } from '../utils/toast';
import '../styles/modal.css';

const ModalPrecoFixo = ({ isOpen, onClose, onSave, precoEditando }) => {
  const [formData, setFormData] = useState({
    tipoChamado: '',
    maoObra: '',
    pecas: '0,00',
    total: '',
    descricao: '',
    ativo: true
  });

  useEffect(() => {
    if (isOpen) {
      if (precoEditando) {
        setFormData({
          tipoChamado: precoEditando.tipoChamado || '',
          maoObra: precoEditando.maoObra || '',
          pecas: precoEditando.pecas || '0,00',
          total: precoEditando.total || '',
          descricao: precoEditando.descricao || '',
          ativo: precoEditando.ativo !== undefined ? precoEditando.ativo : true
        });
      } else {
        setFormData({
          tipoChamado: '',
          maoObra: '',
          pecas: '0,00',
          total: '',
          descricao: '',
          ativo: true
        });
      }
    }
  }, [isOpen, precoEditando]);

  // Calcular total automaticamente
  useEffect(() => {
    if (formData.maoObra && formData.pecas) {
      const maoObra = parseFloat(formData.maoObra.replace(/[^\d,]/g, '').replace(',', '.')) || 0;
      const pecas = parseFloat(formData.pecas.replace(/[^\d,]/g, '').replace(',', '.')) || 0;
      const total = maoObra + pecas;
      setFormData(prev => ({ ...prev, total: total.toFixed(2).replace('.', ',') }));
    }
  }, [formData.maoObra, formData.pecas]);

  const formatarMoeda = (valor) => {
    const apenasNumeros = valor.replace(/[^\d,]/g, '');
    if (!apenasNumeros) return '';
    const numero = parseFloat(apenasNumeros.replace(',', '.')) || 0;
    return numero.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === 'maoObra' || name === 'pecas') {
      setFormData(prev => ({ ...prev, [name]: formatarMoeda(value) }));
    } else if (type === 'checkbox') {
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.tipoChamado.trim()) {
      Toast.error('Preencha o tipo de chamado');
      return;
    }

    if (!formData.maoObra || parseFloat(formData.maoObra.replace(/[^\d,]/g, '').replace(',', '.')) <= 0) {
      Toast.error('Preencha o valor da mão de obra');
      return;
    }

    if (!formData.total || parseFloat(formData.total.replace(/[^\d,]/g, '').replace(',', '.')) <= 0) {
      Toast.error('Valor total inválido');
      return;
    }

    onSave(formData);
    handleClose();
  };

  const handleClose = () => {
    setFormData({
      tipoChamado: '',
      maoObra: '',
      pecas: '0,00',
      total: '',
      descricao: '',
      ativo: true
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            {precoEditando ? 'Editar Preço Fixo' : 'Novo Preço Fixo'}
          </h2>
          <button className="modal-close" onClick={handleClose}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label htmlFor="tipoChamado">
                Tipo de Chamado <span className="required">*</span>
              </label>
              <select
                id="tipoChamado"
                name="tipoChamado"
                value={formData.tipoChamado}
                onChange={handleChange}
                required
              >
                <option value="">Selecione o tipo...</option>
                <option value="Hardware - Troca de Componentes">Hardware - Troca de Componentes</option>
                <option value="Hardware - Diagnóstico e Reparo">Hardware - Diagnóstico e Reparo</option>
                <option value="Hardware - Limpeza e Manutenção">Hardware - Limpeza e Manutenção</option>
                <option value="Software - Instalação de Sistema">Software - Instalação de Sistema</option>
                <option value="Software - Remoção de Vírus">Software - Remoção de Vírus</option>
                <option value="Software - Configuração e Otimização">Software - Configuração e Otimização</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="maoObra">
                Valor Mão de Obra <span className="required">*</span>
              </label>
              <input
                type="text"
                id="maoObra"
                name="maoObra"
                value={formData.maoObra}
                onChange={handleChange}
                placeholder="R$ 0,00"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="pecas">Valor Peças</label>
              <input
                type="text"
                id="pecas"
                name="pecas"
                value={formData.pecas}
                onChange={handleChange}
                placeholder="R$ 0,00"
              />
            </div>

            <div className="form-group">
              <label htmlFor="total">
                Valor Total <span className="required">*</span>
              </label>
              <input
                type="text"
                id="total"
                name="total"
                value={formData.total}
                onChange={handleChange}
                placeholder="R$ 0,00"
                required
                readOnly
                className="readonly-input"
              />
              <small className="form-hint">Calculado automaticamente (Mão de Obra + Peças)</small>
            </div>

            <div className="form-group">
              <label htmlFor="descricao">Descrição</label>
              <textarea
                id="descricao"
                name="descricao"
                value={formData.descricao}
                onChange={handleChange}
                placeholder="Descrição do serviço..."
                rows="3"
              />
            </div>

            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  name="ativo"
                  checked={formData.ativo}
                  onChange={handleChange}
                />
                <span>Preço ativo</span>
              </label>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={handleClose}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary">
              {precoEditando ? 'Atualizar' : 'Criar'} Preço
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ModalPrecoFixo;

