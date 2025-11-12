import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useChamados } from '../context/ChamadosContext';
import { Toast } from '../utils/toast';
import '../styles/components.css';

const Tecnico = () => {
  const { user } = useAuth();
  const { chamados, aceitarChamado, refreshChamados, atualizarStatusChamado, finalizarChamado } = useChamados();
  const navigate = useNavigate();
  const [searchDisponiveis, setSearchDisponiveis] = useState('');
  const [searchMeus, setSearchMeus] = useState('');
  const [filterMeus, setFilterMeus] = useState('all');
  const [activeTab, setActiveTab] = useState('disponiveis');

  // Remover useEffect que pode causar loops - o refresh será feito quando necessário
  // useEffect(() => {
  //   refreshChamados();
  // }, [refreshChamados]);

  // Filtrar chamados disponíveis
  const disponiveis = chamados.filter(c => {
    const statusNormalizado = c.status === 'Recente' || c.status === 'Em Aberto' ? 'Aberto' : c.status;
    const tecnicoId = c.tecnicoId !== undefined ? c.tecnicoId : c.prestadorId;
    
    if (statusNormalizado !== 'Aberto' || tecnicoId) return false;
    
    if (user?.serviceType) {
      const chamadoTipo = c.tipo || (c.tipoDetalhado?.includes('Hardware') ? 'hardware' : 'software');
      const userCategory = user.serviceType.split(' - ')[0].trim().toLowerCase();
      if (userCategory !== chamadoTipo) return false;
    }
    
    if (searchDisponiveis) {
      const termo = searchDisponiveis.toLowerCase();
      return c.protocolo.toLowerCase().includes(termo) ||
             (c.tipoDetalhado || c.tipo || '').toLowerCase().includes(termo) ||
             (c.solicitante || '').toLowerCase().includes(termo) ||
             (c.descricao || '').toLowerCase().includes(termo);
    }
    
    return true;
  });

  // Filtrar meus chamados
  const meusChamados = chamados.filter(c => {
    const tecnicoId = c.tecnicoId !== undefined ? c.tecnicoId : c.prestadorId;
    return tecnicoId === user?.id;
  });

  const meusFiltrados = meusChamados.filter(c => {
    if (searchMeus) {
      const termo = searchMeus.toLowerCase();
      if (!c.protocolo.toLowerCase().includes(termo) &&
          !(c.tipoDetalhado || c.tipo || '').toLowerCase().includes(termo) &&
          !c.status.toLowerCase().includes(termo) &&
          !(c.descricao || '').toLowerCase().includes(termo)) {
        return false;
      }
    }
    
    if (filterMeus === 'andamento') {
      const status = c.status === 'Em Andamento' ? 'Em andamento' : c.status;
      return status === 'Em andamento' || status === 'Aguardando peça';
    } else if (filterMeus === 'concluidos') {
      return c.status === 'Concluído';
    }
    
    return true;
  });

  const emAndamento = meusChamados.filter(c => {
    const status = c.status === 'Em Andamento' ? 'Em andamento' : c.status;
    return status === 'Em andamento' || status === 'Aguardando peça';
  }).length;

  const concluidos = meusChamados.filter(c => c.status === 'Concluído').length;

  const handleAceitar = (id, e) => {
    e?.stopPropagation();
    if (aceitarChamado(id)) {
      Toast.success('Chamado aceito!');
      refreshChamados();
      setActiveTab('meus');
    }
  };

  const handleIniciarAtendimento = (id, e) => {
    e?.stopPropagation();
    if (atualizarStatusChamado(id, 'Em andamento')) {
      Toast.success('Status atualizado com sucesso ✅');
      refreshChamados();
    }
  };

  const handleConcluir = (id, e) => {
    e?.stopPropagation();
    if (window.confirm('Tem certeza que deseja concluir este chamado?')) {
      // Usar atualizarStatusChamado para simplesmente mudar para Concluído
      if (atualizarStatusChamado(id, 'Concluído')) {
        Toast.success('Status atualizado com sucesso ✅');
        refreshChamados();
      }
    }
  };

  return (
    <div className="fade-in">
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{disponiveis.length}</div>
          <div className="stat-label">Disponíveis</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{emAndamento}</div>
          <div className="stat-label">Em Andamento</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{concluidos}</div>
          <div className="stat-label">Concluídos</div>
        </div>
      </div>

      <div className="tabs-container" style={{ marginBottom: '24px' }}>
        <button
          className={`tab-btn ${activeTab === 'disponiveis' ? 'active' : ''}`}
          onClick={() => setActiveTab('disponiveis')}
        >
          📋 Disponíveis
        </button>
        <button
          className={`tab-btn ${activeTab === 'meus' ? 'active' : ''}`}
          onClick={() => setActiveTab('meus')}
        >
          👤 Meus Chamados ({meusChamados.length})
        </button>
      </div>

      {/* Chamados Disponíveis */}
      <div className="card" style={{ display: activeTab === 'disponiveis' ? 'block' : 'none' }}>
        <div className="card-header">
          <h2 className="card-title">Chamados Disponíveis</h2>
        </div>
        
        <div className="search-container">
          <div className="search-box">
            <input
              type="text"
              className="search-input"
              placeholder="Buscar..."
              value={searchDisponiveis}
              onChange={(e) => setSearchDisponiveis(e.target.value)}
            />
          </div>
        </div>

        <div className="chamados-list">
          {disponiveis.length === 0 ? (
            <p style={{ textAlign: 'center', padding: '40px', color: 'var(--gray-600)' }}>
              Nenhum chamado disponível.
            </p>
          ) : (
            disponiveis.map(chamado => (
              <div
                key={chamado.id}
                className="chamado-item"
                onClick={() => navigate(`/chamado/${chamado.id}`)}
                style={{ cursor: 'pointer' }}
              >
                <div className="chamado-header">
                  <span className="chamado-id">{chamado.protocolo}</span>
                  <span className="chamado-status status-aberto">{chamado.status}</span>
                </div>
                <div className="chamado-info">
                  <div className="info-item">
                    <span className="info-label">Solicitante</span>
                    <span className="info-value">{chamado.solicitante}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Tipo</span>
                    <span className="info-value">{chamado.tipoDetalhado || chamado.tipo}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Data</span>
                    <span className="info-value">{chamado.data}</span>
                  </div>
                </div>
                <div className="info-item">
                  <span className="info-label">Descrição</span>
                  <span className="info-value">{chamado.descricao}</span>
                </div>
                <div className="chamado-actions" onClick={(e) => e.stopPropagation()}>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={(e) => handleAceitar(chamado.id, e)}
                  >
                    Aceitar
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Meus Chamados */}
      <div className="card" style={{ display: activeTab === 'meus' ? 'block' : 'none' }}>
        <div className="card-header">
          <h2 className="card-title">Meus Chamados</h2>
        </div>
        
        <div className="search-container">
          <div className="search-box">
            <input
              type="text"
              className="search-input"
              placeholder="Buscar..."
              value={searchMeus}
              onChange={(e) => setSearchMeus(e.target.value)}
            />
          </div>
        </div>

        <div className="filters">
          <button
            className={`filter-btn ${filterMeus === 'all' ? 'active' : ''}`}
            onClick={() => setFilterMeus('all')}
          >
            Todos
          </button>
          <button
            className={`filter-btn ${filterMeus === 'andamento' ? 'active' : ''}`}
            onClick={() => setFilterMeus('andamento')}
          >
            Em Andamento
          </button>
          <button
            className={`filter-btn ${filterMeus === 'concluidos' ? 'active' : ''}`}
            onClick={() => setFilterMeus('concluidos')}
          >
            Concluídos
          </button>
        </div>

        <div className="chamados-list">
          {meusFiltrados.length === 0 ? (
            <p style={{ textAlign: 'center', padding: '40px', color: 'var(--gray-600)' }}>
              Nenhum chamado encontrado.
            </p>
          ) : (
            meusFiltrados.map(chamado => {
              const statusNormalizado = chamado.status === 'Recente' || chamado.status === 'Em Aberto' ? 'Aberto' : 
                                        chamado.status === 'Em Andamento' ? 'Em andamento' : chamado.status;
              const podeIniciar = statusNormalizado === 'Aberto';
              const podeConcluir = statusNormalizado === 'Em andamento';
              const prioridadeLabel = chamado.prioridade 
                ? chamado.prioridade.charAt(0).toUpperCase() + chamado.prioridade.slice(1)
                : 'Média';
              const tipoLabel = chamado.tipo === 'hardware' ? 'Hardware' : 
                                chamado.tipo === 'software' ? 'Software' : 
                                (chamado.tipoDetalhado || chamado.tipo || 'N/A');
              
              return (
                <div
                  key={chamado.id}
                  className="chamado-item"
                  onClick={() => navigate(`/chamado/${chamado.id}`)}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="chamado-header">
                    <span className="chamado-id">{chamado.protocolo}</span>
                    <span className={`chamado-status status-${statusNormalizado.toLowerCase().replace(' ', '-')}`}>
                      {statusNormalizado}
                    </span>
                  </div>
                  
                  {/* Título */}
                  <div className="info-item" style={{ marginBottom: '8px' }}>
                    <span className="info-label">Título</span>
                    <span className="info-value" style={{ fontWeight: '600', fontSize: '1.1rem' }}>
                      {chamado.titulo || chamado.descricao?.substring(0, 50) || 'Sem título'}
                    </span>
                  </div>
                  
                  {/* Informações principais */}
                  <div className="chamado-info">
                    <div className="info-item">
                      <span className="info-label">Tipo</span>
                      <span className="info-value">{tipoLabel}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Prioridade</span>
                      <span className={`info-value ${
                        chamado.prioridade === 'alta' ? 'text-danger' : 
                        chamado.prioridade === 'baixa' ? 'text-success' : 
                        'text-warning'
                      }`} style={{ fontWeight: '600' }}>
                        {prioridadeLabel}
                      </span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Status</span>
                      <span className={`info-value status-${statusNormalizado.toLowerCase().replace(' ', '-')}`} style={{ fontWeight: '600' }}>
                        {statusNormalizado}
                      </span>
                    </div>
                  </div>
                  
                  {/* Descrição */}
                  <div className="info-item" style={{ marginTop: '8px', marginBottom: '12px' }}>
                    <span className="info-label">Descrição</span>
                    <span className="info-value" style={{ 
                      display: 'block', 
                      marginTop: '4px',
                      color: 'var(--gray-700)',
                      lineHeight: '1.5'
                    }}>
                      {chamado.descricao || 'Sem descrição'}
                    </span>
                  </div>
                  
                  {/* Botões de ação */}
                  <div className="chamado-actions" onClick={(e) => e.stopPropagation()} style={{ 
                    display: 'flex', 
                    gap: '8px', 
                    marginTop: '12px',
                    paddingTop: '12px',
                    borderTop: '1px solid var(--gray-200)'
                  }}>
                    {podeIniciar && (
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={(e) => handleIniciarAtendimento(chamado.id, e)}
                        title="Iniciar atendimento do chamado"
                      >
                        ▶️ Iniciar Atendimento
                      </button>
                    )}
                    {podeConcluir && (
                      <button
                        className="btn btn-success btn-sm"
                        onClick={(e) => handleConcluir(chamado.id, e)}
                        title="Concluir chamado"
                      >
                        ✅ Concluir
                      </button>
                    )}
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/chamado/${chamado.id}`);
                      }}
                      title="Ver detalhes do chamado"
                    >
                      📄 Ver Detalhes
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default Tecnico;
