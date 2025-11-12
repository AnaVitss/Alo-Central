import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useChamados } from '../context/ChamadosContext';
import { Toast } from '../utils/toast';
import { getPrecosFixos } from '../utils/precosFixos';
import ModalFinalizarChamado from '../components/ModalFinalizarChamado';
import '../styles/components.css';
import '../styles/modal.css';

const DetalheChamado = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { 
    chamados,
    getChamadoById, 
    aceitarChamado, 
    finalizarChamado,
    cancelarChamado,
    registrarObservacao,
    atualizarStatusChamado,
    registrarDiagnostico,
    registrarResolucao,
    adicionarAnexo,
    updateChamado,
    refreshChamados 
  } = useChamados();
  
  const [chamado, setChamado] = useState(null);
  const [observacao, setObservacao] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);
  const [rating, setRating] = useState(0);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [showModalFinalizar, setShowModalFinalizar] = useState(false);
  const [precosFixos, setPrecosFixos] = useState([]);
  const [editando, setEditando] = useState(false);
  const [editForm, setEditForm] = useState({ titulo: '', descricao: '', prioridade: '' });
  
  // Estados para técnico
  const [novoStatus, setNovoStatus] = useState('');
  const [diagnostico, setDiagnostico] = useState('');
  const [resolucao, setResolucao] = useState('');
  const [anexoNome, setAnexoNome] = useState('');

  // Carregar preços fixos apenas uma vez
  useEffect(() => {
    setPrecosFixos(getPrecosFixos());
  }, []);

  // Atualizar chamado quando a lista de chamados mudar ou o ID mudar
  useEffect(() => {
    const chamadoData = getChamadoById(id);
    if (chamadoData) {
      setChamado(chamadoData);
      setDiagnostico(chamadoData.diagnostico || '');
      setResolucao(chamadoData.resolucao || '');
      setNovoStatus(chamadoData.status || '');
      setEditForm({
        titulo: chamadoData.titulo || chamadoData.descricao?.substring(0, 50) || '',
        descricao: chamadoData.descricao || '',
        prioridade: chamadoData.prioridade || 'média'
      });
    }
  }, [id, chamados, getChamadoById]);

  if (!chamado) {
    return (
      <div className="card">
        <p>Carregando chamado...</p>
      </div>
    );
  }

  const statusNormalizado = chamado.status === 'Recente' || chamado.status === 'Em Aberto' ? 'Aberto' : 
                            chamado.status === 'Em Andamento' ? 'Em andamento' : chamado.status;
  const tecnicoId = chamado.tecnicoId !== undefined ? chamado.tecnicoId : chamado.prestadorId;
  const isMeuChamado = user?.type === 'prestador' && tecnicoId === user?.id;
  const isDisponivel = statusNormalizado === 'Aberto' && !tecnicoId;

  // Handlers
  const handleAceitar = () => {
    aceitarChamado(chamado.id);
    // O estado será atualizado automaticamente pelo useEffect
  };

  const handleAtualizarStatus = () => {
    if (!novoStatus || novoStatus === chamado.status) return;
    atualizarStatusChamado(chamado.id, novoStatus);
    // O estado será atualizado automaticamente pelo useEffect
  };

  const handleSalvarDiagnostico = () => {
    if (!diagnostico.trim()) {
      Toast.error('Digite o diagnóstico');
      return;
    }
    registrarDiagnostico(chamado.id, diagnostico);
    // O estado será atualizado automaticamente pelo useEffect
  };

  const handleSalvarResolucao = () => {
    if (!resolucao.trim()) {
      Toast.error('Digite a resolução');
      return;
    }
    registrarResolucao(chamado.id, resolucao);
    // O estado será atualizado automaticamente pelo useEffect
  };

  const handleAdicionarAnexo = () => {
    if (!anexoNome.trim()) {
      Toast.error('Digite o nome do anexo');
      return;
    }
    const anexo = {
      nome: anexoNome,
      tipo: 'imagem',
      data: new Date().toLocaleString('pt-BR'),
      url: `#anexo-${Date.now()}`
    };
    if (adicionarAnexo(chamado.id, anexo)) {
      setAnexoNome('');
      // O estado será atualizado automaticamente pelo useEffect
    }
  };

  const handleRegistrarObservacao = () => {
    if (!observacao.trim()) {
      Toast.error('Digite uma observação');
      return;
    }
    if (registrarObservacao(chamado.id, observacao)) {
      setObservacao('');
      // O estado será atualizado automaticamente pelo useEffect
    }
  };

  const handleFinalizar = () => {
    setShowModalFinalizar(true);
  };

  const handleConfirmarFinalizacao = (dados) => {
    finalizarChamado(chamado.id, dados);
    setShowModalFinalizar(false);
    // O estado será atualizado automaticamente pelo useEffect
  };

  const handleCancelar = () => {
    if (window.confirm(`Tem certeza que deseja cancelar o chamado ${chamado.protocolo}?`)) {
      if (cancelarChamado(chamado.id)) {
        navigate('/dashboard');
      }
    }
  };

  const handleFeedback = () => {
    if (rating === 0) {
      Toast.error('Selecione uma avaliação');
      return;
    }
    const feedbackText = `Avaliação: ${rating} estrela${rating > 1 ? 's' : ''}${feedbackComment ? ` | Comentário: ${feedbackComment}` : ''}`;
    updateChamado(chamado.id, { feedback: feedbackText, rating, feedbackComment: feedbackComment || null }, {
      usuario: user?.name || user?.nome || 'Cliente',
      acao: 'Feedback Registrado',
      detalhes: `Avaliação: ${rating} estrela${rating > 1 ? 's' : ''}${feedbackComment ? ` - ${feedbackComment}` : ''}`
    });
    setShowFeedback(false);
    setRating(0);
    setFeedbackComment('');
    // O estado será atualizado automaticamente pelo useEffect
  };

  const handleSalvarEdicao = () => {
    if (!editForm.titulo && !editForm.descricao) {
      Toast.error('Título ou descrição são obrigatórios');
      return;
    }
    updateChamado(chamado.id, {
      titulo: editForm.titulo || editForm.descricao.substring(0, 50),
      descricao: editForm.descricao,
      prioridade: editForm.prioridade
    }, {
      usuario: user?.name || user?.nome || 'Cliente',
      acao: 'Chamado Editado',
      detalhes: 'Informações do chamado foram atualizadas pelo cliente'
    });
    setEditando(false);
    // O estado será atualizado automaticamente pelo useEffect
  };

  return (
    <div className="fade-in">
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Chamado {chamado.protocolo}</h2>
          <span className={`chamado-status status-${chamado.status.toLowerCase().replace(' ', '-')}`}>
            {chamado.status}
          </span>
        </div>

        <div className="form-group">
          <label>Solicitante</label>
          <input type="text" value={chamado.solicitante || ''} readOnly />
        </div>

        <div className="form-group">
          <label>Tipo de Serviço</label>
          <input type="text" value={chamado.tipoDetalhado || chamado.tipo || ''} readOnly />
        </div>

        {chamado.prioridade && (
          <div className="form-group">
            <label>Prioridade</label>
            <input type="text" value={chamado.prioridade.charAt(0).toUpperCase() + chamado.prioridade.slice(1)} readOnly />
          </div>
        )}

        <div className="form-group">
          <label>Data e Hora</label>
          <input type="text" value={chamado.data || ''} readOnly />
        </div>

        <div className="form-group">
          <label>Descrição</label>
          {editando && statusNormalizado === 'Aberto' ? (
            <textarea 
              value={editForm.descricao} 
              onChange={(e) => setEditForm({ ...editForm, descricao: e.target.value })}
              rows={6}
            />
          ) : (
            <textarea value={chamado.descricao || ''} readOnly />
          )}
        </div>

        {/* Formulário de edição */}
        {editando && statusNormalizado === 'Aberto' && (
          <div className="card" style={{ marginTop: '24px', background: 'var(--gray-50)' }}>
            <h3 style={{ marginBottom: '16px' }}>Editar Chamado</h3>
            <div className="form-group">
              <label>Título</label>
              <input
                type="text"
                value={editForm.titulo}
                onChange={(e) => setEditForm({ ...editForm, titulo: e.target.value })}
                placeholder="Título do chamado"
              />
            </div>
            <div className="form-group">
              <label>Prioridade</label>
              <select
                value={editForm.prioridade}
                onChange={(e) => setEditForm({ ...editForm, prioridade: e.target.value })}
              >
                <option value="baixa">Baixa</option>
                <option value="média">Média</option>
                <option value="alta">Alta</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
              <button className="btn btn-primary" onClick={handleSalvarEdicao}>
                Salvar Alterações
              </button>
              <button className="btn btn-secondary" onClick={() => {
                setEditando(false);
                setEditForm({
                  titulo: chamado.titulo || chamado.descricao?.substring(0, 50) || '',
                  descricao: chamado.descricao || '',
                  prioridade: chamado.prioridade || 'média'
                });
              }}>
                Cancelar
              </button>
            </div>
          </div>
        )}

        {/* Diagnóstico (se preenchido) */}
        {chamado.diagnostico && (
          <div className="form-group">
            <label>📋 Diagnóstico Técnico</label>
            <div style={{ padding: '16px', background: 'var(--gray-50)', borderRadius: 'var(--radius)', whiteSpace: 'pre-wrap' }}>
              {chamado.diagnostico}
            </div>
          </div>
        )}

        {/* Resolução (se preenchida) */}
        {chamado.resolucao && (
          <div className="form-group">
            <label>✅ Resolução Técnica</label>
            <div style={{ padding: '16px', background: 'var(--gray-50)', borderRadius: 'var(--radius)', whiteSpace: 'pre-wrap' }}>
              {chamado.resolucao}
            </div>
          </div>
        )}

        {/* Observações */}
        {chamado.observacoes && chamado.observacoes.length > 0 && (
          <div className="form-group">
            <label>Observações</label>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {chamado.observacoes.map((obs, idx) => (
                <li key={idx} style={{ padding: '12px', background: 'var(--gray-50)', marginBottom: '8px', borderRadius: 'var(--radius)' }}>
                  {obs}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Anexos */}
        {chamado.anexos && chamado.anexos.length > 0 && (
          <div className="form-group">
            <label>📎 Anexos</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {chamado.anexos.map((anexo, idx) => (
                <div key={idx} style={{ padding: '12px', background: 'var(--gray-50)', borderRadius: 'var(--radius)' }}>
                  <strong>{anexo.nome}</strong> ({anexo.tipo}) - {anexo.data}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Valores (após conclusão) */}
        {chamado.status === 'Concluído' && (
          <>
            {user?.type === 'admin' && (
              <>
                {chamado.valorMaoObra && (
                  <div className="form-group">
                    <label>Valor Mão de Obra</label>
                    <input type="text" value={chamado.valorMaoObra} readOnly />
                  </div>
                )}
                {chamado.valorPecas && (
                  <div className="form-group">
                    <label>Valor Peças</label>
                    <input type="text" value={chamado.valorPecas} readOnly />
                  </div>
                )}
                {chamado.valor && (
                  <div className="form-group">
                    <label>Valor Total</label>
                    <input type="text" value={chamado.valor} readOnly style={{ fontWeight: '600', fontSize: '1.1rem', color: 'var(--success)' }} />
                  </div>
                )}
              </>
            )}
            {user?.type === 'prestador' && (
              <>
                {chamado.valorMaoObra && (
                  <div className="form-group">
                    <label>Valor Mão de Obra (Visualização)</label>
                    <input type="text" value={chamado.valorMaoObra} readOnly />
                  </div>
                )}
                {chamado.valorPecas && (
                  <div className="form-group">
                    <label>Valor Peças (Visualização)</label>
                    <input type="text" value={chamado.valorPecas} readOnly />
                  </div>
                )}
              </>
            )}
            {user?.type === 'solicitante' && chamado.valor && (
              <div className="form-group">
                <label>Valor Total Cobrado</label>
                <input type="text" value={chamado.valor} readOnly style={{ fontWeight: '600', fontSize: '1.1rem', color: 'var(--success)' }} />
              </div>
            )}
          </>
        )}

        {/* Histórico */}
        {chamado.historico && chamado.historico.length > 0 && (
          <div className="form-group">
            <label>Histórico</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {chamado.historico.map((item, idx) => (
                <div key={idx} style={{ padding: '16px', background: 'var(--gray-50)', borderRadius: 'var(--radius)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontWeight: '600' }}>{item.acao}</span>
                    <span style={{ fontSize: '12px', color: 'var(--gray-600)' }}>{item.data}</span>
                  </div>
                  <div style={{ fontSize: '14px', color: 'var(--gray-700)' }}>
                    <strong>{item.usuario}</strong> - {item.detalhes}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Ações para Técnico */}
        {user?.type === 'prestador' && (
          <div style={{ marginTop: '24px', paddingTop: '24px', borderTop: '1px solid var(--gray-200)' }}>
            {isDisponivel && (
              <button className="btn btn-primary" onClick={handleAceitar}>
                Aceitar Chamado
              </button>
            )}

            {isMeuChamado && statusNormalizado !== 'Concluído' && (
              <>
                {/* Atualizar Status */}
                <div className="form-group">
                  <label>Atualizar Status</label>
                  <select
                    value={novoStatus}
                    onChange={(e) => setNovoStatus(e.target.value)}
                    style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius)', border: '1px solid var(--gray-300)' }}
                  >
                    <option value="">Selecione</option>
                    <option value="Em andamento">Em andamento</option>
                    <option value="Aguardando peça">Aguardando peça</option>
                    <option value="Concluído">Concluído</option>
                  </select>
                  <button className="btn btn-secondary" onClick={handleAtualizarStatus} style={{ marginTop: '8px' }} disabled={!novoStatus || novoStatus === chamado.status}>
                    Atualizar Status
                  </button>
                </div>

                {/* Diagnóstico */}
                <div className="form-group">
                  <label>📋 Diagnóstico</label>
                  <textarea
                    value={diagnostico}
                    onChange={(e) => setDiagnostico(e.target.value)}
                    placeholder="Causa do problema, testes realizados..."
                    rows={4}
                  />
                  <button className="btn btn-secondary" onClick={handleSalvarDiagnostico} style={{ marginTop: '8px' }}>
                    Salvar Diagnóstico
                  </button>
                </div>

                {/* Resolução */}
                <div className="form-group">
                  <label>✅ Resolução</label>
                  <textarea
                    value={resolucao}
                    onChange={(e) => setResolucao(e.target.value)}
                    placeholder="O que foi feito para corrigir..."
                    rows={4}
                  />
                  <button className="btn btn-secondary" onClick={handleSalvarResolucao} style={{ marginTop: '8px' }}>
                    Salvar Resolução
                  </button>
                </div>

                {/* Anexar */}
                <div className="form-group">
                  <label>📎 Anexar Arquivo</label>
                  <input
                    type="text"
                    value={anexoNome}
                    onChange={(e) => setAnexoNome(e.target.value)}
                    placeholder="Nome do arquivo/foto"
                    style={{ width: '100%', padding: '8px', borderRadius: 'var(--radius)', border: '1px solid var(--gray-300)' }}
                  />
                  <button className="btn btn-secondary" onClick={handleAdicionarAnexo} style={{ marginTop: '8px' }}>
                    Adicionar Anexo
                  </button>
                </div>

                {/* Observação */}
                <div className="form-group">
                  <label>📝 Observação</label>
                  <textarea
                    value={observacao}
                    onChange={(e) => setObservacao(e.target.value)}
                    placeholder="Observações técnicas..."
                    rows={3}
                  />
                  <button className="btn btn-secondary" onClick={handleRegistrarObservacao} style={{ marginTop: '8px' }}>
                    Registrar Observação
                  </button>
                </div>

                {/* Finalizar */}
                <button className="btn btn-success" onClick={handleFinalizar} style={{ marginTop: '16px' }}>
                  ✅ Finalizar Chamado
                </button>
              </>
            )}

            {isMeuChamado && statusNormalizado === 'Concluído' && (
              <div className="alert alert-success">
                <strong>✅ Chamado Finalizado</strong>
              </div>
            )}
          </div>
        )}

        {/* Ações para Cliente */}
        {(user?.type === 'solicitante' || user?.tipo === 'cliente') && (
          <div style={{ marginTop: '24px', paddingTop: '24px', borderTop: '1px solid var(--gray-200)' }}>
            {/* Editar Chamado (apenas se status for "Aberto") */}
            {statusNormalizado === 'Aberto' && (
              <>
                <button 
                  className="btn btn-secondary" 
                  onClick={() => setEditando(true)} 
                  style={{ marginBottom: '16px', marginRight: '8px' }}
                >
                  ✏️ Editar Chamado
                </button>
                <button className="btn btn-danger" onClick={handleCancelar} style={{ marginBottom: '16px' }}>
                  ❌ Cancelar Chamado
                </button>
              </>
            )}
            
            
            {/* Feedback (apenas se concluído e ainda não avaliado) */}
            {chamado.status === 'Concluído' && !showFeedback && !chamado.feedback && (
              <button className="btn btn-success" onClick={() => setShowFeedback(true)}>
                ⭐ Avaliar Atendimento
              </button>
            )}
          </div>
        )}

        {showFeedback && (
          <div className="card" style={{ marginTop: '24px', background: 'var(--gray-50)' }}>
            <h3 style={{ marginBottom: '16px' }}>Avalie o Atendimento</h3>
            <p style={{ marginBottom: '16px', color: 'var(--gray-600)' }}>
              Selecione de 1 a 5 estrelas para avaliar o serviço prestado
            </p>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', justifyContent: 'center' }}>
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  style={{
                    fontSize: '40px',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: star <= rating ? '#fbbf24' : 'var(--gray-300)',
                    transition: 'transform 0.2s',
                    padding: '4px'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.2)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                >
                  ★
                </button>
              ))}
            </div>
            {rating > 0 && (
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                  Comentários (opcional)
                </label>
                <textarea
                  value={feedbackComment}
                  onChange={(e) => setFeedbackComment(e.target.value)}
                  placeholder="Deixe seus comentários sobre o atendimento..."
                  rows={4}
                  style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius)', border: '1px solid var(--gray-300)' }}
                />
              </div>
            )}
            <div style={{ display: 'flex', gap: '12px' }}>
              <button className="btn btn-primary" onClick={handleFeedback} disabled={rating === 0}>
                Enviar Feedback
              </button>
              <button className="btn btn-secondary" onClick={() => {
                setShowFeedback(false);
                setRating(0);
                setFeedbackComment('');
              }}>
                Cancelar
              </button>
            </div>
          </div>
        )}

        <div style={{ marginTop: '24px', display: 'flex', gap: '12px' }}>
          <button className="btn btn-secondary" onClick={() => navigate(-1)}>
            Voltar
          </button>
        </div>
      </div>

      <ModalFinalizarChamado
        isOpen={showModalFinalizar}
        onClose={() => setShowModalFinalizar(false)}
        onConfirm={handleConfirmarFinalizacao}
        chamado={chamado}
        precosFixos={precosFixos}
      />
    </div>
  );
};

export default DetalheChamado;
