import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useChamados } from '../context/ChamadosContext';
import { useDebounce } from '../utils/debounce';
import '../styles/components.css';

const Dashboard = React.memo(() => {
  const { user } = useAuth();
  const { chamados: allChamados, getChamadosByUser, refreshChamados } = useChamados();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');

  // Debounce da busca para melhor performance
  const debouncedSearchTerm = useDebounce(searchTerm, 200);

  // Remover useEffect que pode causar loops - o refresh será feito quando necessário
  // useEffect(() => {
  //   refreshChamados();
  // }, [refreshChamados]);

  // Memoizar chamados do usuário
  const chamados = useMemo(() => {
    if (!user) return [];
    return getChamadosByUser(user.id, user.type);
  }, [user, allChamados, getChamadosByUser]);

  // Memoizar filtragem para evitar recálculos desnecessários
  const filteredChamados = useMemo(() => {
    const searchLower = debouncedSearchTerm.toLowerCase();
    return chamados.filter(c => {
      const matchesSearch = !debouncedSearchTerm || 
        c.protocolo.toLowerCase().includes(searchLower) ||
        (c.tipoDetalhado || c.tipo || '').toLowerCase().includes(searchLower) ||
        c.status.toLowerCase().includes(searchLower) ||
        c.descricao.toLowerCase().includes(searchLower);
      
      const matchesFilter = filter === 'all' || 
        (filter === 'Aberto' && (c.status === 'Aberto' || c.status === 'Recente' || c.status === 'Em Aberto')) ||
        (filter === 'Em andamento' && (c.status === 'Em andamento' || c.status === 'Em Andamento')) ||
        (filter === 'Concluído' && c.status === 'Concluído');
      
      return matchesSearch && matchesFilter;
    });
  }, [chamados, debouncedSearchTerm, filter]);

  // Memoizar estatísticas
  const stats = useMemo(() => {
    const abertos = chamados.filter(c => {
      const status = c.status === 'Recente' || c.status === 'Em Aberto' ? 'Aberto' : c.status;
      return status === 'Aberto';
    }).length;

    const emAndamento = chamados.filter(c => {
      const status = c.status === 'Em Andamento' ? 'Em andamento' : c.status;
      return status === 'Em andamento';
    }).length;

    const concluidos = chamados.filter(c => c.status === 'Concluído').length;
    
    return { abertos, emAndamento, concluidos };
  }, [chamados]);

  // Callbacks otimizados
  const handleSearchChange = useCallback((e) => {
    setSearchTerm(e.target.value);
  }, []);

  const handleFilterChange = useCallback((newFilter) => {
    setFilter(newFilter);
  }, []);

  return (
    <div className="fade-in">
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{stats.abertos}</div>
          <div className="stat-label">Abertos</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.emAndamento}</div>
          <div className="stat-label">Em Andamento</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.concluidos}</div>
          <div className="stat-label">Concluídos</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Meus Chamados</h2>
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/novo-chamado')}>
            ➕ Novo Chamado
          </button>
        </div>
        
        <div className="search-container">
          <div className="search-box">
            <input
              type="text"
              className="search-input"
              placeholder="Buscar..."
              value={searchTerm}
              onChange={handleSearchChange}
            />
          </div>
        </div>

        <div className="filters">
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => handleFilterChange('all')}
          >
            Todos
          </button>
          <button
            className={`filter-btn ${filter === 'Aberto' ? 'active' : ''}`}
            onClick={() => handleFilterChange('Aberto')}
          >
            Abertos
          </button>
          <button
            className={`filter-btn ${filter === 'Em andamento' ? 'active' : ''}`}
            onClick={() => handleFilterChange('Em andamento')}
          >
            Em Andamento
          </button>
          <button
            className={`filter-btn ${filter === 'Concluído' ? 'active' : ''}`}
            onClick={() => handleFilterChange('Concluído')}
          >
            Concluídos
          </button>
        </div>

        <div className="chamados-list">
          {filteredChamados.length === 0 ? (
            <p style={{ textAlign: 'center', padding: '40px', color: 'var(--gray-600)' }}>
              Nenhum chamado encontrado.
            </p>
          ) : (
            filteredChamados.map(chamado => (
              <div
                key={chamado.id}
                className="chamado-item"
                onClick={() => navigate(`/chamado/${chamado.id}`)}
                style={{ cursor: 'pointer' }}
              >
                <div className="chamado-header">
                  <span className="chamado-id">{chamado.protocolo}</span>
                  <span className={`chamado-status status-${chamado.status.toLowerCase().replace(' ', '-')}`}>
                    {chamado.status}
                  </span>
                </div>
                <div className="chamado-info">
                  <div className="info-item">
                    <span className="info-label">Tipo</span>
                    <span className="info-value">{chamado.tipoDetalhado || chamado.tipo}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Data</span>
                    <span className="info-value">{chamado.data}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Prioridade</span>
                    <span className="info-value">{chamado.prioridade || 'média'}</span>
                  </div>
                  {chamado.status === 'Concluído' && chamado.valor && (
                    <div className="info-item">
                      <span className="info-label">Valor</span>
                      <span className="info-value" style={{ color: 'var(--success)', fontWeight: '600' }}>
                        {chamado.valor}
                      </span>
                    </div>
                  )}
                </div>
                <div className="info-item">
                  <span className="info-label">Descrição</span>
                  <span className="info-value">{chamado.descricao}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
});

Dashboard.displayName = 'Dashboard';

export default Dashboard;
