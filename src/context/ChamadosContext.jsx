import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { DataManager, getTabela, salvarTabela } from '../utils/storage';
import { Toast } from '../utils/toast';
import { useAuth } from './AuthContext';
import { initDefaultData } from '../utils/initData';
import * as chamadosModule from '../utils/chamados';

const ChamadosContext = createContext(null);

export const useChamados = () => {
  const context = useContext(ChamadosContext);
  if (!context) {
    throw new Error('useChamados deve ser usado dentro de ChamadosProvider');
  }
  return context;
};

// Normalizar estrutura de dados
const normalizeChamado = (chamado) => {
  // Normalizar IDs
  if (!chamado.clienteId && chamado.solicitanteId) {
    chamado.clienteId = chamado.solicitanteId;
  }
  if (!chamado.tecnicoId && chamado.prestadorId !== undefined) {
    chamado.tecnicoId = chamado.prestadorId;
  }

  // Normalizar status
  if (chamado.status === 'Recente' || chamado.status === 'Em Aberto') {
    chamado.status = 'Aberto';
  } else if (chamado.status === 'Em Andamento') {
    chamado.status = 'Em andamento';
  }

  // Normalizar tipo
  if (!chamado.tipo) {
    if (chamado.tipoDetalhado) {
      chamado.tipo = chamado.tipoDetalhado.includes('Hardware') ? 'hardware' : 'software';
    } else {
      chamado.tipo = 'hardware';
    }
  }

  // Garantir tipoDetalhado
  if (!chamado.tipoDetalhado && chamado.tipo) {
    if (chamado.tipo.includes('Hardware') || chamado.tipo.includes('Software')) {
      chamado.tipoDetalhado = chamado.tipo;
    } else {
      chamado.tipoDetalhado = chamado.tipo === 'hardware' ? 'Hardware - Manutenção' : 'Software - Manutenção';
    }
  }

  // Adicionar campos obrigatórios
  if (!chamado.dataAbertura) {
    chamado.dataAbertura = chamado.data ? new Date(chamado.data).toISOString() : new Date().toISOString();
  }
  if (!chamado.prioridade) {
    chamado.prioridade = 'média';
  }
  if (!chamado.feedback) {
    chamado.feedback = '';
  }
  if (chamado.status === 'Concluído' && !chamado.dataConclusao) {
    chamado.dataConclusao = new Date().toISOString();
  }

  // Compatibilidade
  if (!chamado.solicitante && chamado.clienteId) {
    const users = DataManager.get('users') || [];
    const cliente = users.find(u => u.id === chamado.clienteId);
    if (cliente) chamado.solicitante = cliente.name;
  }
  if (!chamado.solicitanteId) chamado.solicitanteId = chamado.clienteId;
  if (chamado.tecnicoId !== undefined && !chamado.prestadorId) {
    chamado.prestadorId = chamado.tecnicoId;
  }

  return chamado;
};

// Dados iniciais mockados
const getInitialChamados = () => {
  const agora = new Date();
  const ontem = new Date(agora.getTime() - 86400000);
  const doisDiasAtras = new Date(agora.getTime() - 172800000);

  return [
    {
      id: 1,
      clienteId: 1,
      tecnicoId: null,
      tipo: 'hardware',
      tipoDetalhado: 'Hardware - Troca de Componentes',
      descricao: 'Computador não está ligando. Suspeita de problema na fonte de energia ou HD com defeito.',
      prioridade: 'alta',
      status: 'Aberto',
      dataAbertura: agora.toISOString(),
      dataConclusao: null,
      feedback: '',
      solicitante: 'Lívia de Queiroz',
      solicitanteId: 1,
      prestadorId: null,
      data: agora.toLocaleString('pt-BR'),
      observacoes: [],
      tempoExecucao: null,
      valor: null,
      protocolo: 'CH-2025-001',
      historico: [{
        data: agora.toLocaleString('pt-BR'),
        usuario: 'Lívia de Queiroz',
        acao: 'Chamado Criado',
        detalhes: 'Chamado CH-2025-001 criado com sucesso. Tipo: Hardware - Troca de Componentes'
      }]
    },
    {
      id: 2,
      clienteId: 1,
      tecnicoId: 2,
      tipo: 'hardware',
      tipoDetalhado: 'Hardware - Diagnóstico e Reparo',
      descricao: 'Computador não inicia. Verificar fonte de energia e componentes internos.',
      prioridade: 'alta',
      status: 'Em andamento',
      dataAbertura: ontem.toISOString(),
      dataConclusao: null,
      feedback: '',
      solicitante: 'Lívia de Queiroz',
      solicitanteId: 1,
      prestadorId: 2,
      data: ontem.toLocaleString('pt-BR'),
      observacoes: ['Fonte de energia verificada', 'Teste de componentes iniciado'],
      tempoExecucao: null,
      valor: null,
      protocolo: 'CH-2025-002',
      historico: [{
        data: ontem.toLocaleString('pt-BR'),
        usuario: 'Lívia de Queiroz',
        acao: 'Chamado Criado',
        detalhes: 'Chamado CH-2025-002 criado com sucesso. Tipo: Hardware - Diagnóstico e Reparo'
      }, {
        data: new Date(ontem.getTime() + 3600000).toLocaleString('pt-BR'),
        usuario: 'Sofia Natali',
        acao: 'Chamado Aceito',
        detalhes: 'Técnico Sofia Natali aceitou o chamado e iniciou o atendimento.'
      }]
    },
    {
      id: 3,
      clienteId: 1,
      tecnicoId: 2,
      tipo: 'hardware',
      tipoDetalhado: 'Hardware - Limpeza e Manutenção',
      descricao: 'Computador superaquecendo e desligando sozinho. Necessário limpeza interna e troca de pasta térmica.',
      prioridade: 'média',
      status: 'Concluído',
      dataAbertura: doisDiasAtras.toISOString(),
      dataConclusao: new Date(doisDiasAtras.getTime() + 7200000).toISOString(),
      feedback: '',
      solicitante: 'Lívia de Queiroz',
      solicitanteId: 1,
      prestadorId: 2,
      data: doisDiasAtras.toLocaleString('pt-BR'),
      observacoes: ['Limpeza completa realizada', 'Pasta térmica trocada', 'Sistema funcionando normalmente'],
      tempoExecucao: '2 horas',
      valor: 'R$ 150,00',
      protocolo: 'CH-2025-003',
      historico: [{
        data: doisDiasAtras.toLocaleString('pt-BR'),
        usuario: 'Lívia de Queiroz',
        acao: 'Chamado Criado',
        detalhes: 'Chamado CH-2025-003 criado com sucesso. Tipo: Hardware - Limpeza e Manutenção'
      }, {
        data: new Date(doisDiasAtras.getTime() + 3600000).toLocaleString('pt-BR'),
        usuario: 'Sofia Natali',
        acao: 'Chamado Aceito',
        detalhes: 'Técnico Sofia Natali aceitou o chamado e iniciou o atendimento.'
      }, {
        data: new Date(doisDiasAtras.getTime() + 7200000).toLocaleString('pt-BR'),
        usuario: 'Sofia Natali',
        acao: 'Chamado Finalizado',
        detalhes: 'Chamado concluído. Tempo de execução: 2 horas. Valor cobrado: R$ 150,00.'
      }]
    },
    {
      id: 4,
      clienteId: 1,
      tecnicoId: null,
      tipo: 'software',
      tipoDetalhado: 'Software - Instalação de Sistema',
      descricao: 'Necessário instalar Windows 10 e configurar programas básicos.',
      prioridade: 'média',
      status: 'Aberto',
      dataAbertura: agora.toISOString(),
      dataConclusao: null,
      feedback: '',
      solicitante: 'Lívia de Queiroz',
      solicitanteId: 1,
      prestadorId: null,
      data: agora.toLocaleString('pt-BR'),
      observacoes: [],
      tempoExecucao: null,
      valor: null,
      protocolo: 'CH-2025-004',
      historico: [{
        data: agora.toLocaleString('pt-BR'),
        usuario: 'Lívia de Queiroz',
        acao: 'Chamado Criado',
        detalhes: 'Chamado CH-2025-004 criado com sucesso. Tipo: Software - Instalação de Sistema'
      }]
    }
  ];
};

export const ChamadosProvider = ({ children }) => {
  const { user } = useAuth();
  const [chamados, setChamados] = useState([]);
  const [loading, setLoading] = useState(true);

  // Carregar chamados do localStorage
  const loadChamados = useCallback(() => {
    try {
      initDefaultData(); // Garantir que usuários existam
      const stored = getTabela('chamados');
      if (stored && stored.length > 0) {
        return stored.map(normalizeChamado);
      }
      const initial = getInitialChamados().map(normalizeChamado);
      // Salvar inicial se não existir
      if (initial.length > 0) {
        salvarTabela('chamados', initial);
      }
      return initial;
    } catch (error) {
      console.error('Erro ao carregar chamados:', error);
      return [];
    }
  }, []);

  // Salvar chamados no localStorage
  const saveChamados = useCallback((chamadosToSave) => {
    try {
      salvarTabela('chamados', chamadosToSave);
      return true;
    } catch (error) {
      console.error('Erro ao salvar chamados:', error);
      return false;
    }
  }, []);

  // Função para recarregar chamados do localStorage e atualizar estado
  const refreshChamados = useCallback(() => {
    try {
      const loaded = loadChamados();
      setChamados(loaded);
      return loaded;
    } catch (error) {
      console.error('Erro ao atualizar chamados:', error);
      return [];
    }
  }, [loadChamados]);

  // Carregar ao iniciar
  useEffect(() => {
    const loaded = loadChamados();
    setChamados(loaded);
    setLoading(false);
  }, [loadChamados]);

  // Criar novo chamado
  const createChamado = useCallback((tipoDetalhado, descricao, prioridade = 'média') => {
    if (!user) {
      Toast.error('Usuário não autenticado');
      return null;
    }

    try {
      // Usar módulo chamados para criar
      const novoChamado = chamadosModule.criar({
        titulo: descricao.substring(0, 50),
        tipo: tipoDetalhado.includes('Hardware') ? 'hardware' : 'software',
        tipoDetalhado: tipoDetalhado,
        descricao: descricao,
        prioridade: prioridade
      });

      if (novoChamado) {
        // Atualizar estado imediatamente
        refreshChamados();
        return novoChamado;
      }

      return null;
    } catch (error) {
      console.error('Erro ao criar chamado:', error);
      Toast.error('Erro ao criar chamado');
      return null;
    }
  }, [user, refreshChamados]);

  // Atualizar chamado
  const updateChamado = useCallback((id, updates, acaoHistorico = null) => {
    try {
      // Atualizar no estado local de forma síncrona e imediata
      setChamados(prevChamados => {
        const index = prevChamados.findIndex(c => c.id === parseInt(id));
        if (index === -1) {
          // Se não encontrou, recarregar do storage
          console.warn('Chamado não encontrado no estado, recarregando...');
          const loaded = loadChamados();
          return loaded;
        }

        // Criar cópia do chamado atual
        const chamado = { ...prevChamados[index] };
        
        // Adicionar histórico se fornecido
        if (acaoHistorico) {
          if (!chamado.historico) chamado.historico = [];
          chamado.historico = [...chamado.historico, {
            data: new Date().toLocaleString('pt-BR'),
            usuario: acaoHistorico.usuario || 'Sistema',
            acao: acaoHistorico.acao || 'Atualização',
            detalhes: acaoHistorico.detalhes || ''
          }];
        }

        // Aplicar updates
        const chamadoAtualizado = normalizeChamado({ ...chamado, ...updates });
        
        // Criar nova lista com o chamado atualizado
        const updated = [...prevChamados];
        updated[index] = chamadoAtualizado;
        
        // Salvar no localStorage de forma síncrona para garantir consistência
        saveChamados(updated);
        
        // Se tiver status, também atualizar no módulo chamados.js
        if (updates.status) {
          try {
            chamadosModule.atualizarStatus(id, updates.status);
          } catch (err) {
            console.warn('Erro ao atualizar status no módulo:', err);
          }
        }
        
        return updated;
      });
      
      return true;
    } catch (error) {
      console.error('Erro ao atualizar chamado:', error);
      // Em caso de erro, recarregar do storage
      refreshChamados();
      return false;
    }
  }, [saveChamados, refreshChamados, loadChamados]);

  // Aceitar chamado (técnico)
  const aceitarChamado = useCallback((id) => {
    if (!user) {
      Toast.error('Usuário não autenticado');
      return false;
    }

    try {
      // Atualizar diretamente no estado (mais rápido)
      const sucesso = updateChamado(id, { 
        tecnicoId: user.id, 
        prestadorId: user.id,
        status: 'Em andamento'
      }, {
        usuario: user.name || user.nome,
        acao: 'Chamado Aceito',
        detalhes: `Técnico ${user.name || user.nome} aceitou o chamado`
      });
      
      // Depois sincronizar com o módulo (sem bloquear)
      if (sucesso) {
        try {
          chamadosModule.atualizarStatus(id, 'Em andamento');
          // Atualizar também o técnico no módulo
          chamadosModule.atribuirTecnico(id, user.id);
        } catch (err) {
          console.warn('Erro ao sincronizar com módulo:', err);
        }
      }
      
      return sucesso;
    } catch (error) {
      console.error('Erro ao aceitar chamado:', error);
      Toast.error('Erro ao aceitar chamado');
      return false;
    }
  }, [user, updateChamado]);

  // Finalizar chamado (com dados completos do modal)
  const finalizarChamado = (id, dados) => {
    if (!user) {
      Toast.error('Usuário não autenticado');
      return false;
    }

    const detalhes = `Chamado concluído. Tempo: ${dados.tempoExecucao}. ` +
      `Mão de Obra: ${dados.valorMaoObra}, Peças: ${dados.valorPecas}, Total: ${dados.valorTotal}`;

    return updateChamado(id, {
      status: 'Concluído',
      dataConclusao: new Date().toISOString(),
      tempoExecucao: dados.tempoExecucao,
      valor: dados.valorTotal,
      valorMaoObra: dados.valorMaoObra,
      valorPecas: dados.valorPecas,
      precoFixoId: dados.precoFixoId || null
    }, {
      usuario: user.name,
      acao: 'Chamado Finalizado',
      detalhes
    });
  };

  // Cancelar chamado (cliente)
  const cancelarChamado = useCallback((id) => {
    if (!user) {
      Toast.error('Usuário não autenticado');
      return false;
    }

    try {
      // Buscar chamado atual do estado
      const chamadoAtual = chamados.find(c => c.id === parseInt(id));
      if (!chamadoAtual) {
        Toast.error('Chamado não encontrado');
        return false;
      }

      // Apenas o solicitante pode cancelar e apenas se estiver aberto ou em andamento
      if (chamadoAtual.clienteId !== user.id && chamadoAtual.solicitanteId !== user.id) {
        Toast.error('Você não tem permissão para cancelar este chamado');
        return false;
      }

      const statusNormalizado = chamadoAtual.status === 'Recente' || chamadoAtual.status === 'Em Aberto' ? 'Aberto' : chamadoAtual.status;
      if (statusNormalizado !== 'Aberto' && statusNormalizado !== 'Em andamento') {
        Toast.error('Apenas chamados abertos ou em andamento podem ser cancelados');
        return false;
      }

      // Atualizar status
      const sucesso = chamadosModule.atualizarStatus(id, 'Cancelado');
      if (sucesso) {
        // Atualizar no estado
        updateChamado(id, { 
          status: 'Cancelado',
          dataConclusao: new Date().toISOString()
        }, {
          usuario: user.name || user.nome,
          acao: 'Chamado Cancelado',
          detalhes: 'Chamado cancelado pelo cliente'
        });
      }
      return sucesso;
    } catch (error) {
      console.error('Erro ao cancelar chamado:', error);
      Toast.error('Erro ao cancelar chamado');
      return false;
    }
  }, [user, chamados, updateChamado]);

  // Registrar observação
  const registrarObservacao = useCallback((id, observacao) => {
    if (!user) {
      Toast.error('Usuário não autenticado');
      return false;
    }

    try {
      const sucesso = chamadosModule.adicionarObservacao(id, observacao);
      if (sucesso) {
        // Recarregar para pegar observações atualizadas
        refreshChamados();
      }
      return sucesso;
    } catch (error) {
      console.error('Erro ao registrar observação:', error);
      Toast.error('Erro ao registrar observação');
      return false;
    }
  }, [user, refreshChamados]);

  // Atualizar status do chamado (para técnicos)
  const atualizarStatusChamado = useCallback((id, novoStatus) => {
    if (!user) {
      Toast.error('Usuário não autenticado');
      return false;
    }

    try {
      const statusMap = {
        'Em análise': 'Em análise',
        'Em andamento': 'Em andamento',
        'Aguardando peça': 'Aguardando peça',
        'Concluído': 'Concluído'
      };

      const statusNormalizado = statusMap[novoStatus] || novoStatus;
      
      // Atualizar diretamente no estado (mais rápido)
      const sucesso = updateChamado(id, { status: statusNormalizado }, {
        usuario: user.name || user.nome,
        acao: 'Status Atualizado',
        detalhes: `Status alterado para: ${statusNormalizado}`
      });
      
      // Depois sincronizar com o módulo (sem bloquear)
      if (sucesso) {
        try {
          chamadosModule.atualizarStatus(id, statusNormalizado);
        } catch (err) {
          console.warn('Erro ao sincronizar com módulo:', err);
        }
      }
      
      return sucesso;
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
      Toast.error('Erro ao atualizar status');
      return false;
    }
  }, [user, updateChamado]);

  // Registrar diagnóstico
  const registrarDiagnostico = (id, diagnostico) => {
    if (!user) {
      Toast.error('Usuário não autenticado');
      return false;
    }

    return updateChamado(id, { diagnostico }, {
      usuario: user.name,
      acao: 'Diagnóstico Registrado',
      detalhes: 'Diagnóstico técnico registrado'
    });
  };

  // Registrar resolução
  const registrarResolucao = (id, resolucao) => {
    if (!user) {
      Toast.error('Usuário não autenticado');
      return false;
    }

    return updateChamado(id, { resolucao }, {
      usuario: user.name,
      acao: 'Resolução Registrada',
      detalhes: 'Resolução técnica registrada'
    });
  };

  // Adicionar peça/material utilizado
  const adicionarPecaMaterial = (id, peca) => {
    if (!user) {
      Toast.error('Usuário não autenticado');
      return false;
    }

    const chamado = chamados.find(c => c.id === parseInt(id));
    if (!chamado) return false;

    const pecas = [...(chamado.pecasUtilizadas || []), peca];
    
    return updateChamado(id, { pecasUtilizadas: pecas }, {
      usuario: user.name,
      acao: 'Peça/Material Adicionado',
      detalhes: `${peca.nome} - Qtd: ${peca.quantidade}`
    });
  };

  // Remover peça/material
  const removerPecaMaterial = (id, index) => {
    if (!user) {
      Toast.error('Usuário não autenticado');
      return false;
    }

    const chamado = chamados.find(c => c.id === parseInt(id));
    if (!chamado) return false;

    const pecas = [...(chamado.pecasUtilizadas || [])];
    pecas.splice(index, 1);
    
    return updateChamado(id, { pecasUtilizadas: pecas }, {
      usuario: user.name,
      acao: 'Peça/Material Removido',
      detalhes: 'Peça removida da lista'
    });
  };

  // Adicionar anexo (simulado - apenas salva referência)
  const adicionarAnexo = (id, anexo) => {
    if (!user) {
      Toast.error('Usuário não autenticado');
      return false;
    }

    const chamado = chamados.find(c => c.id === parseInt(id));
    if (!chamado) return false;

    const anexos = [...(chamado.anexos || []), anexo];
    
    return updateChamado(id, { anexos }, {
      usuario: user.name,
      acao: 'Anexo Adicionado',
      detalhes: `Anexo: ${anexo.nome}`
    });
  };

  // Obter chamado por ID
  const getChamadoById = (id) => {
    return chamadosModule.buscarPorId(id) || chamados.find(c => c.id === parseInt(id));
  };

  // Filtrar chamados por usuário
  const getChamadosByUser = (userId, userType) => {
    // Normalizar tipo
    const tipoNormalizado = userType === 'solicitante' ? 'cliente' : 
                           userType === 'prestador' ? 'tecnico' : userType;

    if (tipoNormalizado === 'cliente' || userType === 'solicitante') {
      return chamadosModule.listarPorCliente(userId);
    } else if (tipoNormalizado === 'tecnico' || userType === 'prestador') {
      const meusChamados = chamadosModule.listarPorTecnico(userId);
      // Adicionar chamados disponíveis (sem técnico atribuído)
      const disponiveis = chamados.filter(c => {
        const statusNormalizado = c.status === 'Recente' || c.status === 'Em Aberto' ? 'Aberto' : c.status;
        const tecnicoId = c.tecnicoId !== undefined ? c.tecnicoId : c.prestadorId;
        return statusNormalizado === 'Aberto' && !tecnicoId;
      });
      return [...meusChamados, ...disponiveis];
    } else {
      return chamadosModule.listarTodos();
    }
  };

  const value = {
    chamados,
    loading,
    createChamado,
    updateChamado,
    aceitarChamado,
    finalizarChamado,
    cancelarChamado,
    registrarObservacao,
    atualizarStatusChamado,
    registrarDiagnostico,
    registrarResolucao,
    adicionarPecaMaterial,
    removerPecaMaterial,
    adicionarAnexo,
    getChamadoById,
    getChamadosByUser,
    refreshChamados
  };

  return <ChamadosContext.Provider value={value}>{children}</ChamadosContext.Provider>;
};

