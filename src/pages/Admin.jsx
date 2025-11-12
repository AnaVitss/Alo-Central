import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useChamados } from '../context/ChamadosContext';
import { DataManager, getTabela } from '../utils/storage';
import { 
  getPrecosFixos, 
  criarPrecoFixo, 
  atualizarPrecoFixo, 
  excluirPrecoFixo 
} from '../utils/precosFixos';
import { Toast } from '../utils/toast';
import { atribuirTecnico } from '../utils/chamados';
import { 
  listarUsuarios, 
  criarUsuario, 
  editarUsuario, 
  excluirUsuario 
} from '../utils/usuarios';
import ModalPrecoFixo from '../components/ModalPrecoFixo';
import ModalUsuario from '../components/ModalUsuario';
import '../styles/components.css';
import '../styles/modal.css';

const Admin = () => {
  const { user } = useAuth();
  const { chamados, refreshChamados } = useChamados();
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');
  const [precosFixos, setPrecosFixos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [tecnicos, setTecnicos] = useState([]);
  const [showModalPreco, setShowModalPreco] = useState(false);
  const [precoEditando, setPrecoEditando] = useState(null);
  const [atribuindoTecnico, setAtribuindoTecnico] = useState(null);
  const [showModalUsuario, setShowModalUsuario] = useState(false);
  const [usuarioEditando, setUsuarioEditando] = useState(null);
  const [searchUsuario, setSearchUsuario] = useState('');

  useEffect(() => {
    carregarPrecosFixos();
    carregarUsuarios();
    // Não chamar refreshChamados aqui - será carregado pelo contexto
  }, []);

  const carregarPrecosFixos = () => {
    setPrecosFixos(getPrecosFixos());
  };

  const carregarUsuarios = () => {
    // Usar módulo de usuários para listar
    const todosUsuarios = listarUsuarios();
    setUsuarios(todosUsuarios);
    
    // Carregar técnicos separadamente
    const tecnicosList = todosUsuarios.filter(u => 
      u.type === 'prestador' || u.type === 'tecnico' || u.tipo === 'tecnico' || u.tipo === 'prestador'
    ).map(t => ({
      id: t.id,
      nome: t.name || t.nome,
      email: t.email,
      tipo: t.type || t.tipo
    }));
    setTecnicos(tecnicosList);
  };

  const handleAtribuirTecnico = (chamadoId, tecnicoId) => {
    if (!tecnicoId) {
      Toast.error('Selecione um técnico');
      return;
    }
    
    if (atribuirTecnico(chamadoId, tecnicoId)) {
      setAtribuindoTecnico(null);
      refreshChamados();
      Toast.success('Técnico atribuído com sucesso!');
    }
  };

  // Estatísticas
  const stats = {
    total: chamados.length,
    abertos: chamados.filter(c => {
      const status = c.status === 'Recente' || c.status === 'Em Aberto' ? 'Aberto' : c.status;
      return status === 'Aberto';
    }).length,
    emAndamento: chamados.filter(c => {
      const status = c.status === 'Em Andamento' ? 'Em andamento' : c.status;
      return status === 'Em andamento';
    }).length,
    concluidos: chamados.filter(c => c.status === 'Concluído').length,
    cancelados: chamados.filter(c => c.status === 'Cancelado').length,
    hardware: chamados.filter(c => (c.tipo || '').includes('hardware') || (c.tipoDetalhado || '').includes('Hardware')).length,
    software: chamados.filter(c => (c.tipo || '').includes('software') || (c.tipoDetalhado || '').includes('Software')).length,
    receitaTotal: chamados
      .filter(c => c.status === 'Concluído' && c.valor)
      .reduce((acc, c) => {
        const valor = parseFloat(c.valor.replace(/[^\d,]/g, '').replace(',', '.')) || 0;
        return acc + valor;
      }, 0),
    tempoMedio: (() => {
      const concluidosComTempo = chamados.filter(c => 
        c.status === 'Concluído' && c.tempoExecucao
      );
      if (concluidosComTempo.length === 0) return '0h';
      // Simular cálculo de tempo médio (assumindo formato "Xh Ymin")
      return '2h 30min'; // Placeholder
    })()
  };

  // Filtrar chamados
  const filteredChamados = chamados.filter(c => {
    const matchesSearch = !searchTerm ||
      c.protocolo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.tipoDetalhado || c.tipo || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.solicitante || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.status.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filter === 'all' ||
      c.status === filter ||
      (filter === 'Aberto' && (c.status === 'Aberto' || c.status === 'Recente' || c.status === 'Em Aberto')) ||
      (filter === 'Em andamento' && (c.status === 'Em andamento' || c.status === 'Em Andamento'));
    
    return matchesSearch && matchesFilter;
  });

  // Exportar relatório completo
  const exportRelatorio = () => {
    const dataAtual = new Date().toLocaleString('pt-BR');
    let content = '═══════════════════════════════════════════════════════\n';
    content += '        RELATÓRIO DE CHAMADOS - ALÔ CENTRAL\n';
    content += '═══════════════════════════════════════════════════════\n\n';
    content += `Data do Relatório: ${dataAtual}\n\n`;
    
    // Estatísticas Gerais
    content += '📊 ESTATÍSTICAS GERAIS\n';
    content += '─────────────────────────────────────────────────────\n';
    content += `Total de Chamados: ${stats.total}\n`;
    content += `Abertos: ${stats.abertos}\n`;
    content += `Em Andamento: ${stats.emAndamento}\n`;
    content += `Concluídos: ${stats.concluidos}\n`;
    content += `Cancelados: ${stats.cancelados}\n\n`;
    
    // Por Tipo
    content += '📋 POR TIPO DE SERVIÇO\n';
    content += '─────────────────────────────────────────────────────\n';
    content += `Hardware: ${stats.hardware}\n`;
    content += `Software: ${stats.software}\n\n`;
    
    // Financeiro
    content += '💰 INFORMAÇÕES FINANCEIRAS\n';
    content += '─────────────────────────────────────────────────────\n';
    content += `Receita Total: R$ ${stats.receitaTotal.toFixed(2).replace('.', ',')}\n`;
    content += `Tempo Médio de Atendimento: ${stats.tempoMedio}\n\n`;
    
    // Detalhes dos Chamados
    content += '📝 DETALHES DOS CHAMADOS\n';
    content += '─────────────────────────────────────────────────────\n\n';
    
    filteredChamados.forEach((c, idx) => {
      content += `${idx + 1}. ${c.protocolo}\n`;
      content += `   Solicitante: ${c.solicitante || 'N/A'}\n`;
      content += `   Tipo: ${c.tipoDetalhado || c.tipo || 'N/A'}\n`;
      content += `   Status: ${c.status}\n`;
      content += `   Prioridade: ${c.prioridade || 'média'}\n`;
      content += `   Data: ${c.data || 'N/A'}\n`;
      if (c.valor) {
        content += `   Valor: ${c.valor}\n`;
      }
      if (c.tempoExecucao) {
        content += `   Tempo de Execução: ${c.tempoExecucao}\n`;
      }
      content += `   Descrição: ${(c.descricao || '').substring(0, 100)}${c.descricao && c.descricao.length > 100 ? '...' : ''}\n\n`;
    });

    content += '═══════════════════════════════════════════════════════\n';
    content += 'Relatório gerado automaticamente pelo sistema Alô Central\n';
    content += '═══════════════════════════════════════════════════════\n';

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relatorio-alo-central-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    Toast.success('Relatório exportado com sucesso! 📄');
  };

  // Gerenciar preços
  const handleSalvarPreco = (dados) => {
    try {
      if (precoEditando) {
        atualizarPrecoFixo(precoEditando.id, dados);
        Toast.success('Preço atualizado!');
      } else {
        criarPrecoFixo(dados);
        Toast.success('Preço criado!');
      }
      carregarPrecosFixos();
      setShowModalPreco(false);
      setPrecoEditando(null);
    } catch (error) {
      Toast.error('Erro ao salvar');
    }
  };

  const handleExcluirPreco = (id) => {
    if (window.confirm('Excluir este preço?')) {
      excluirPrecoFixo(id);
      Toast.success('Preço excluído!');
      carregarPrecosFixos();
    }
  };

  // Gerenciar usuários
  const handleSalvarUsuario = (dados) => {
    try {
      if (usuarioEditando) {
        // Editar usuário existente
        if (editarUsuario(usuarioEditando.id, dados)) {
          carregarUsuarios();
          setShowModalUsuario(false);
          setUsuarioEditando(null);
          // Recarregar técnicos também
          carregarUsuarios();
        }
      } else {
        // Criar novo usuário
        if (criarUsuario(dados)) {
          carregarUsuarios();
          setShowModalUsuario(false);
          setUsuarioEditando(null);
          // Recarregar técnicos também
          carregarUsuarios();
        }
      }
    } catch (error) {
      Toast.error('Erro ao salvar usuário');
    }
  };

  const handleExcluirUsuario = (id) => {
    const usuario = usuarios.find(u => u.id === id);
    if (!usuario) return;
    
    if (window.confirm(`Tem certeza que deseja excluir o usuário "${usuario.name || usuario.nome}"?\n\nEsta ação não pode ser desfeita.`)) {
      if (excluirUsuario(id)) {
        carregarUsuarios();
        // Recarregar técnicos também
        carregarUsuarios();
      }
    }
  };

  const handleEditarUsuario = (usuario) => {
    setUsuarioEditando(usuario);
    setShowModalUsuario(true);
  };

  // Filtrar usuários
  const usuariosFiltrados = usuarios.filter(u => {
    if (u.id === user?.id) return false; // Não mostrar usuário logado
    
    if (!searchUsuario) return true;
    
    const termo = searchUsuario.toLowerCase();
    return (u.name || u.nome || '').toLowerCase().includes(termo) ||
           (u.email || '').toLowerCase().includes(termo) ||
           (u.type || u.tipo || '').toLowerCase().includes(termo) ||
           (u.phone || '').toLowerCase().includes(termo);
  });

  return (
    <div className="fade-in">
      <div className="tabs-container">
        <button
          className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          📊 Dashboard
        </button>
        <button
          className={`tab-btn ${activeTab === 'precos' ? 'active' : ''}`}
          onClick={() => setActiveTab('precos')}
        >
          💰 Preços
        </button>
        <button
          className={`tab-btn ${activeTab === 'usuarios' ? 'active' : ''}`}
          onClick={() => setActiveTab('usuarios')}
        >
          👥 Usuários
        </button>
      </div>

      {/* Dashboard */}
      {activeTab === 'dashboard' && (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-value">{stats.total}</div>
              <div className="stat-label">Total</div>
            </div>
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
            <div className="stat-card">
              <div className="stat-value">{stats.cancelados}</div>
              <div className="stat-label">Cancelados</div>
            </div>
            <div className="stat-card" style={{ background: 'linear-gradient(135deg, var(--primary-blue) 0%, #1e40af 100%)', color: 'white' }}>
              <div className="stat-value">{stats.hardware}</div>
              <div className="stat-label">Hardware</div>
            </div>
            <div className="stat-card" style={{ background: 'linear-gradient(135deg, var(--warning) 0%, #d97706 100%)', color: 'white' }}>
              <div className="stat-value">{stats.software}</div>
              <div className="stat-label">Software</div>
            </div>
            <div className="stat-card" style={{ background: 'linear-gradient(135deg, var(--success) 0%, #059669 100%)', color: 'white' }}>
              <div className="stat-value">R$ {stats.receitaTotal.toFixed(2).replace('.', ',')}</div>
              <div className="stat-label">Receita Total</div>
            </div>
            <div className="stat-card" style={{ background: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)', color: 'white' }}>
              <div className="stat-value">{stats.tempoMedio}</div>
              <div className="stat-label">Tempo Médio</div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Todos os Chamados</h2>
              <button className="btn btn-primary btn-sm" onClick={exportRelatorio}>
                📄 Exportar
              </button>
            </div>

            <div className="search-container">
              <div className="search-box">
                <input
                  type="text"
                  className="search-input"
                  placeholder="Buscar..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="filters">
              <button
                className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                onClick={() => setFilter('all')}
              >
                Todos
              </button>
              <button
                className={`filter-btn ${filter === 'Aberto' ? 'active' : ''}`}
                onClick={() => setFilter('Aberto')}
              >
                Abertos
              </button>
              <button
                className={`filter-btn ${filter === 'Em andamento' ? 'active' : ''}`}
                onClick={() => setFilter('Em andamento')}
              >
                Em Andamento
              </button>
              <button
                className={`filter-btn ${filter === 'Concluído' ? 'active' : ''}`}
                onClick={() => setFilter('Concluído')}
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
                filteredChamados.map(chamado => {
                  const tecnicoId = chamado.tecnicoId !== undefined ? chamado.tecnicoId : chamado.prestadorId;
                  const tecnicoAtribuido = tecnicos.find(t => t.id === tecnicoId);
                  const statusNormalizado = chamado.status === 'Recente' || chamado.status === 'Em Aberto' ? 'Aberto' : chamado.status;
                  
                  return (
                    <div 
                      key={chamado.id} 
                      className="chamado-item"
                    >
                      <div style={{ cursor: 'pointer' }} onClick={() => navigate(`/chamado/${chamado.id}`)}>
                        <div className="chamado-header">
                          <span className="chamado-id">{chamado.protocolo}</span>
                          <span className={`chamado-status status-${chamado.status.toLowerCase().replace(' ', '-')}`}>
                            {chamado.status}
                          </span>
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
                            <span className="info-label">Técnico</span>
                            <span className="info-value">
                              {tecnicoAtribuido ? tecnicoAtribuido.nome : 'Não atribuído'}
                            </span>
                          </div>
                          <div className="info-item">
                            <span className="info-label">Data</span>
                            <span className="info-value">{chamado.data}</span>
                          </div>
                          {chamado.valor && (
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
                      
                      {/* Ação de atribuir técnico */}
                      {statusNormalizado === 'Aberto' && (
                        <div className="chamado-actions" style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--gray-200)' }}>
                          {atribuindoTecnico === chamado.id ? (
                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                              <select
                                onChange={(e) => {
                                  if (e.target.value) {
                                    handleAtribuirTecnico(chamado.id, parseInt(e.target.value));
                                  }
                                }}
                                style={{ padding: '8px', borderRadius: 'var(--radius)', border: '1px solid var(--gray-300)', flex: 1 }}
                                defaultValue=""
                              >
                                <option value="">Selecione um técnico</option>
                                {tecnicos.map(t => (
                                  <option key={t.id} value={t.id}>{t.nome}</option>
                                ))}
                              </select>
                              <button 
                                className="btn btn-sm btn-secondary"
                                onClick={() => setAtribuindoTecnico(null)}
                              >
                                Cancelar
                              </button>
                            </div>
                          ) : (
                            <button
                              className="btn btn-sm btn-primary"
                              onClick={(e) => {
                                e.stopPropagation();
                                setAtribuindoTecnico(chamado.id);
                              }}
                            >
                              👤 Atribuir Técnico
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}

      {/* Preços Fixos */}
      {activeTab === 'precos' && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Preços Fixos</h2>
            <button 
              className="btn btn-primary btn-sm"
              onClick={() => {
                setPrecoEditando(null);
                setShowModalPreco(true);
              }}
            >
              ➕ Novo
            </button>
          </div>

          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tipo</th>
                  <th>Mão de Obra</th>
                  <th>Peças</th>
                  <th>Total</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {precosFixos.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: 'var(--gray-600)' }}>
                      Nenhum preço cadastrado.
                    </td>
                  </tr>
                ) : (
                  precosFixos.map(preco => (
                    <tr key={preco.id}>
                      <td>{preco.tipoChamado}</td>
                      <td>R$ {preco.maoObra}</td>
                      <td>R$ {preco.pecas}</td>
                      <td style={{ fontWeight: '600', color: 'var(--success)' }}>R$ {preco.total}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            className="btn btn-sm btn-secondary"
                            onClick={() => {
                              setPrecoEditando(preco);
                              setShowModalPreco(true);
                            }}
                          >
                            ✏️ Editar
                          </button>
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => handleExcluirPreco(preco.id)}
                          >
                            🗑️ Excluir
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Usuários */}
      {activeTab === 'usuarios' && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Usuários</h2>
            <button 
              className="btn btn-primary btn-sm"
              onClick={() => {
                setUsuarioEditando(null);
                setShowModalUsuario(true);
              }}
            >
              ➕ Novo Usuário
            </button>
          </div>

          {/* Busca */}
          <div className="search-container" style={{ marginBottom: '16px' }}>
            <div className="search-box">
              <input
                type="text"
                className="search-input"
                placeholder="Buscar usuários..."
                value={searchUsuario}
                onChange={(e) => setSearchUsuario(e.target.value)}
              />
            </div>
          </div>

          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>E-mail</th>
                  <th>Tipo</th>
                  <th>Telefone</th>
                  <th>CPF</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {usuariosFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: 'var(--gray-600)' }}>
                      {searchUsuario ? 'Nenhum usuário encontrado.' : 'Nenhum usuário cadastrado.'}
                    </td>
                  </tr>
                ) : (
                  usuariosFiltrados.map(usuario => {
                    const tipoNormalizado = usuario.type || usuario.tipo;
                    const nomeNormalizado = usuario.name || usuario.nome;
                    
                    return (
                      <tr key={usuario.id}>
                        <td>{nomeNormalizado}</td>
                        <td>{usuario.email}</td>
                        <td>
                          <span className={`badge ${
                            tipoNormalizado === 'admin' ? 'badge-danger' :
                            tipoNormalizado === 'prestador' || tipoNormalizado === 'tecnico' ? 'badge-warning' :
                            'badge-info'
                          }`}>
                            {tipoNormalizado === 'admin' ? 'Administrador' :
                             tipoNormalizado === 'prestador' || tipoNormalizado === 'tecnico' ? 'Técnico' :
                             'Cliente'}
                          </span>
                        </td>
                        <td>{usuario.phone || '-'}</td>
                        <td>{usuario.cpf || '-'}</td>
                        <td>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                              className="btn btn-sm btn-secondary"
                              onClick={() => handleEditarUsuario(usuario)}
                              title="Editar usuário"
                            >
                              ✏️ Editar
                            </button>
                            <button
                              className="btn btn-sm btn-danger"
                              onClick={() => handleExcluirUsuario(usuario.id)}
                              title="Excluir usuário"
                            >
                              🗑️ Excluir
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ModalPrecoFixo
        isOpen={showModalPreco}
        onClose={() => {
          setShowModalPreco(false);
          setPrecoEditando(null);
        }}
        onSave={handleSalvarPreco}
        precoEditando={precoEditando}
      />

      <ModalUsuario
        isOpen={showModalUsuario}
        onClose={() => {
          setShowModalUsuario(false);
          setUsuarioEditando(null);
        }}
        onSave={handleSalvarUsuario}
        usuarioEditando={usuarioEditando}
      />
    </div>
  );
};

export default Admin;
