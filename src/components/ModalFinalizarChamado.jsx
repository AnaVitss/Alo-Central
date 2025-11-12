/**
 * Modal para Finalizar Chamado
 * 
 * Modal profissional para inserir tempo de execução e valor do chamado.
 * Substitui os prompts do navegador.
 * 
 * @component
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { DataManager } from '../utils/storage';
import { Toast } from '../utils/toast';
import '../styles/modal.css';

const ModalFinalizarChamado = ({ isOpen, onClose, onConfirm, chamado, precosFixos }) => {
  const { user } = useAuth();
  const [tempoExecucao, setTempoExecucao] = useState('');
  const [valorMaoObra, setValorMaoObra] = useState('');
  const [valorPecas, setValorPecas] = useState('');
  const [valorTotal, setValorTotal] = useState('');
  const [usarPrecoFixo, setUsarPrecoFixo] = useState(false);
  const [precoFixoSelecionado, setPrecoFixoSelecionado] = useState(null);

  useEffect(() => {
    if (isOpen && chamado) {
      // Verificar se existe preço fixo para este tipo de chamado
      const tipoChamado = chamado.tipoDetalhado || chamado.tipo || '';
      const precoFixo = precosFixos?.find(p => p.tipoChamado === tipoChamado);
      
      if (precoFixo) {
        setPrecoFixoSelecionado(precoFixo);
        setUsarPrecoFixo(true);
        setValorMaoObra(precoFixo.maoObra || '');
        setValorPecas('0,00');
        setValorTotal(precoFixo.total || '');
      } else {
        setUsarPrecoFixo(false);
        setPrecoFixoSelecionado(null);
        setValorMaoObra('');
        setValorPecas('');
        setValorTotal('');
      }
      setTempoExecucao('');
    }
  }, [isOpen, chamado, precosFixos]);

  // Calcular total automaticamente
  useEffect(() => {
    if (!usarPrecoFixo && valorMaoObra && valorPecas) {
      const maoObra = parseFloat(valorMaoObra.replace(/[^\d,]/g, '').replace(',', '.')) || 0;
      const pecas = parseFloat(valorPecas.replace(/[^\d,]/g, '').replace(',', '.')) || 0;
      const total = maoObra + pecas;
      setValorTotal(total.toFixed(2).replace('.', ','));
    }
  }, [valorMaoObra, valorPecas, usarPrecoFixo]);

  const formatarMoeda = (valor) => {
    const apenasNumeros = valor.replace(/[^\d,]/g, '');
    if (!apenasNumeros) return '';
    
    const numero = parseFloat(apenasNumeros.replace(',', '.')) || 0;
    return numero.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };

  const handleMaoObraChange = (e) => {
    const valor = e.target.value;
    setValorMaoObra(formatarMoeda(valor));
  };

  const handlePecasChange = (e) => {
    const valor = e.target.value;
    setValorPecas(formatarMoeda(valor));
  };

  const handleTotalChange = (e) => {
    const valor = e.target.value;
    setValorTotal(formatarMoeda(valor));
  };

  const handleConfirm = () => {
    if (!tempoExecucao.trim()) {
      Toast.error('Preencha o tempo de execução');
      return;
    }

    // Para técnicos, sempre usar valores do preço fixo se disponível
    let maoObraFinal = valorMaoObra;
    let pecasFinal = valorPecas;
    let totalFinal = valorTotal;
    let usarPrecoFixoFinal = usarPrecoFixo;
    let precoFixoIdFinal = precoFixoSelecionado?.id || null;

    if (isTecnico) {
      if (precoFixoSelecionado) {
        // Técnico sempre usa valores do preço fixo quando disponível
        maoObraFinal = precoFixoSelecionado.maoObra;
        pecasFinal = precoFixoSelecionado.pecas || '0,00';
        totalFinal = precoFixoSelecionado.total;
        usarPrecoFixoFinal = true;
        precoFixoIdFinal = precoFixoSelecionado.id;
      } else {
        // Se não houver preço fixo, técnico não pode finalizar (deve ser definido pelo admin)
        Toast.error('Este tipo de chamado não possui preço fixo definido. Entre em contato com o administrador.');
        return;
      }
    } else if (isAdmin) {
      // Admin pode usar preço fixo ou valor personalizado
      if (usarPrecoFixo && precoFixoSelecionado) {
        maoObraFinal = precoFixoSelecionado.maoObra;
        pecasFinal = precoFixoSelecionado.pecas || '0,00';
        totalFinal = precoFixoSelecionado.total;
        precoFixoIdFinal = precoFixoSelecionado.id;
      } else {
        // Validar se valores foram preenchidos
        if (!valorTotal || parseFloat(valorTotal.replace(/[^\d,]/g, '').replace(',', '.')) <= 0) {
          Toast.error('Preencha o valor total');
          return;
        }
      }
    }

    // Validação final do valor total
    if (!totalFinal || parseFloat(totalFinal.replace(/[^\d,]/g, '').replace(',', '.')) <= 0) {
      Toast.error('Valor total inválido');
      return;
    }

    const dados = {
      tempoExecucao: tempoExecucao.trim(),
      valorMaoObra: maoObraFinal ? `R$ ${maoObraFinal}` : 'R$ 0,00',
      valorPecas: pecasFinal ? `R$ ${pecasFinal}` : 'R$ 0,00',
      valorTotal: `R$ ${totalFinal}`,
      usarPrecoFixo: usarPrecoFixoFinal,
      precoFixoId: precoFixoIdFinal
    };

    onConfirm(dados);
    handleClose();
  };

  const handleClose = () => {
    setTempoExecucao('');
    setValorMaoObra('');
    setValorPecas('');
    setValorTotal('');
    setUsarPrecoFixo(false);
    setPrecoFixoSelecionado(null);
    onClose();
  };

  if (!isOpen) return null;

  const isAdmin = user?.type === 'admin';
  const isTecnico = user?.type === 'prestador';

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Finalizar Chamado</h2>
          <button className="modal-close" onClick={handleClose}>×</button>
        </div>

        <div className="modal-body">
          <div className="form-group">
            <label htmlFor="tempoExecucao">
              Tempo de Execução <span className="required">*</span>
            </label>
            <input
              type="text"
              id="tempoExecucao"
              value={tempoExecucao}
              onChange={(e) => setTempoExecucao(e.target.value)}
              placeholder="Ex: 2 horas, 1h 30min, 45 minutos"
              required
            />
            <small className="form-hint">Informe o tempo total gasto no atendimento</small>
          </div>

          {precoFixoSelecionado && (
            <div className="alert alert-info">
              <strong>💰 Preço Fixo Aplicado:</strong> {precoFixoSelecionado.tipoChamado}
              <br />
              Mão de Obra: R$ {precoFixoSelecionado.maoObra} | 
              Total: R$ {precoFixoSelecionado.total}
              <button 
                className="btn-link" 
                onClick={() => {
                  setUsarPrecoFixo(false);
                  setPrecoFixoSelecionado(null);
                  setValorMaoObra('');
                  setValorPecas('');
                  setValorTotal('');
                }}
              >
                Usar valor personalizado
              </button>
            </div>
          )}

          {isAdmin && (
            <div className="form-group">
              <label htmlFor="valorMaoObra">
                Valor Mão de Obra {!usarPrecoFixo && <span className="required">*</span>}
              </label>
              <input
                type="text"
                id="valorMaoObra"
                value={valorMaoObra}
                onChange={handleMaoObraChange}
                placeholder="R$ 0,00"
                disabled={usarPrecoFixo}
                required={!usarPrecoFixo}
              />
            </div>
          )}

          {isTecnico && (
            <div className="form-group">
              <label htmlFor="valorMaoObra">
                Valor Mão de Obra (Visualização)
              </label>
              <input
                type="text"
                id="valorMaoObra"
                value={valorMaoObra ? `R$ ${valorMaoObra}` : 'R$ 0,00'}
                readOnly
                className="readonly-input"
              />
              <small className="form-hint">Você pode visualizar, mas não editar este valor</small>
            </div>
          )}

          {isAdmin && (
            <div className="form-group">
              <label htmlFor="valorPecas">
                Valor Peças {!usarPrecoFixo && <span className="required">*</span>}
              </label>
              <input
                type="text"
                id="valorPecas"
                value={valorPecas}
                onChange={handlePecasChange}
                placeholder="R$ 0,00"
                disabled={usarPrecoFixo}
                required={!usarPrecoFixo}
              />
            </div>
          )}

          {isTecnico && (
            <div className="form-group">
              <label htmlFor="valorPecas">
                Valor Peças (Visualização)
              </label>
              <input
                type="text"
                id="valorPecas"
                value={valorPecas ? `R$ ${valorPecas}` : 'R$ 0,00'}
                readOnly
                className="readonly-input"
              />
              <small className="form-hint">Você pode visualizar, mas não editar este valor</small>
            </div>
          )}

          {/* Valor Total - Admin vê e edita, Técnico não vê */}
          {isAdmin && (
            <div className="form-group">
              <label htmlFor="valorTotal">
                Valor Total <span className="required">*</span>
              </label>
              <input
                type="text"
                id="valorTotal"
                value={valorTotal}
                onChange={handleTotalChange}
                placeholder="R$ 0,00"
                disabled={usarPrecoFixo}
                required
              />
              {usarPrecoFixo && (
                <small className="form-hint">Valor calculado automaticamente do preço fixo</small>
              )}
              {!usarPrecoFixo && (
                <small className="form-hint">Calculado automaticamente (Mão de Obra + Peças)</small>
              )}
            </div>
          )}

          {isTecnico && precoFixoSelecionado && (
            <div className="alert alert-info">
              <strong>ℹ️ Informação:</strong> O valor total será calculado automaticamente pelo sistema.
              <br />
              <small>Você não tem permissão para visualizar o valor total cobrado ao cliente.</small>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={handleClose}>
            Cancelar
          </button>
          <button className="btn btn-primary" onClick={handleConfirm}>
            Finalizar Chamado
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalFinalizarChamado;

