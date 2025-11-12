/**
 * Módulo de Gerenciamento de Chamados
 * Implementa todas as operações CRUD e regras de negócio para chamados
 * 
 * @module chamados
 */

import { getTabela, salvarTabela, gerarId } from './storage';
import { Toast } from './toast';
import { getUsuarioLogado } from './auth';

/**
 * Normaliza estrutura de chamado para garantir compatibilidade
 * @param {Object} chamado - Objeto do chamado
 * @returns {Object} Chamado normalizado
 */
const normalizarChamado = (chamado) => {
  // Normalizar IDs
  if (!chamado.clienteId && chamado.solicitanteId) {
    chamado.clienteId = chamado.solicitanteId;
  }
  if (chamado.tecnicoId === undefined && chamado.prestadorId !== undefined) {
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

  // Garantir campos obrigatórios
  if (!chamado.dataAbertura) {
    chamado.dataAbertura = chamado.data 
      ? new Date(chamado.data).toISOString() 
      : new Date().toISOString();
  }
  if (!chamado.prioridade) {
    chamado.prioridade = 'média';
  }
  if (!chamado.feedback) {
    chamado.feedback = null;
  }
  if (!chamado.dataConclusao && chamado.status === 'Concluído') {
    chamado.dataConclusao = new Date().toISOString();
  }

  // Garantir arrays
  if (!chamado.observacoes) chamado.observacoes = [];
  if (!chamado.historico) chamado.historico = [];

  return chamado;
};

/**
 * Cria um novo chamado
 * @param {Object} dados - Dados do chamado {titulo, tipo, descricao, prioridade}
 * @returns {Object|null} Chamado criado ou null em caso de erro
 */
export const criar = (dados) => {
  try {
    const usuario = getUsuarioLogado();
    if (!usuario) {
      Toast.error('Usuário não autenticado');
      return null;
    }

    // Validar dados obrigatórios
    if (!dados.titulo && !dados.descricao) {
      Toast.error('Título ou descrição são obrigatórios');
      return null;
    }

    const chamados = getTabela('chamados');
    const novoId = gerarId('chamados');
    const ano = new Date().getFullYear();
    const protocolo = `CH-${ano}-${String(novoId).padStart(3, '0')}`;
    const agora = new Date();

    // Determinar tipo de hardware/software
    let tipo = dados.tipo || 'hardware';
    if (dados.tipoDetalhado) {
      tipo = dados.tipoDetalhado.includes('Hardware') ? 'hardware' : 'software';
    }

    const novoChamado = normalizarChamado({
      id: novoId,
      clienteId: usuario.id,
      tecnicoId: null,
      tipo: tipo,
      titulo: dados.titulo || dados.descricao.substring(0, 50),
      descricao: dados.descricao || dados.titulo,
      prioridade: dados.prioridade || 'média',
      status: 'Aberto',
      dataAbertura: agora.toISOString(),
      dataConclusao: null,
      feedback: null,
      observacoes: [],
      historico: [{
        data: agora.toLocaleString('pt-BR'),
        usuario: usuario.nome || usuario.name,
        acao: 'Chamado Criado',
        detalhes: `Chamado ${protocolo} criado com sucesso`
      }],
      protocolo: protocolo,
      tipoDetalhado: dados.tipoDetalhado || dados.tipo || 'Hardware - Manutenção'
    });

    chamados.push(novoChamado);
    
    if (salvarTabela('chamados', chamados)) {
      Toast.success(`Chamado criado — protocolo #${protocolo}`);
      return novoChamado;
    }

    Toast.error('Erro ao salvar chamado');
    return null;
  } catch (error) {
    console.error('Erro ao criar chamado:', error);
    Toast.error('Erro ao criar chamado. Tente novamente.');
    return null;
  }
};

/**
 * Atualiza o status de um chamado
 * @param {number} chamadoId - ID do chamado
 * @param {string} novoStatus - Novo status ('Aberto', 'Em andamento', 'Concluído', 'Cancelado')
 * @returns {boolean} true se atualizou com sucesso
 */
export const atualizarStatus = (chamadoId, novoStatus) => {
  try {
    const usuario = getUsuarioLogado();
    if (!usuario) {
      Toast.error('Usuário não autenticado');
      return false;
    }

    const chamados = getTabela('chamados');
    const index = chamados.findIndex(c => c.id === parseInt(chamadoId));
    
    if (index === -1) {
      Toast.error('Chamado não encontrado');
      return false;
    }

    const chamado = chamados[index];
    const statusAnterior = chamado.status;

    // Atualizar status
    chamado.status = novoStatus;

    // Se concluído, salvar data de conclusão
    if (novoStatus === 'Concluído' && !chamado.dataConclusao) {
      chamado.dataConclusao = new Date().toISOString();
    }

    // Se cancelado, salvar data de conclusão
    if (novoStatus === 'Cancelado' && !chamado.dataConclusao) {
      chamado.dataConclusao = new Date().toISOString();
    }

    // Adicionar ao histórico
    if (!chamado.historico) chamado.historico = [];
    chamado.historico.push({
      data: new Date().toLocaleString('pt-BR'),
      usuario: usuario.nome || usuario.name,
      acao: 'Status Atualizado',
      detalhes: `Status alterado de "${statusAnterior}" para "${novoStatus}"`
    });

    chamados[index] = normalizarChamado(chamado);

    if (salvarTabela('chamados', chamados)) {
      // Não mostrar toast aqui - deixar para o componente decidir
      // Toast.success('Status atualizado com sucesso!');
      return true;
    }

    return false;
  } catch (error) {
    console.error('Erro ao atualizar status:', error);
    Toast.error('Erro ao atualizar status');
    return false;
  }
};

/**
 * Atribui um técnico a um chamado
 * @param {number} chamadoId - ID do chamado
 * @param {number} tecnicoId - ID do técnico
 * @returns {boolean} true se atribuiu com sucesso
 */
export const atribuirTecnico = (chamadoId, tecnicoId) => {
  try {
    const usuario = getUsuarioLogado();
    if (!usuario || usuario.tipo !== 'admin') {
      Toast.error('Apenas administradores podem atribuir técnicos');
      return false;
    }

    const chamados = getTabela('chamados');
    const usuarios = getTabela('usuarios');
    
    const chamadoIndex = chamados.findIndex(c => c.id === parseInt(chamadoId));
    if (chamadoIndex === -1) {
      Toast.error('Chamado não encontrado');
      return false;
    }

    const tecnico = usuarios.find(u => u.id === parseInt(tecnicoId) && (u.tipo === 'tecnico' || u.tipo === 'prestador'));
    if (!tecnico) {
      Toast.error('Técnico não encontrado');
      return false;
    }

    const chamado = chamados[chamadoIndex];
    chamado.tecnicoId = parseInt(tecnicoId);
    chamado.prestadorId = parseInt(tecnicoId);

    // Se estava aberto, mudar para em andamento
    if (chamado.status === 'Aberto' || chamado.status === 'Recente' || chamado.status === 'Em Aberto') {
      chamado.status = 'Em andamento';
    }

    // Adicionar ao histórico
    if (!chamado.historico) chamado.historico = [];
    chamado.historico.push({
      data: new Date().toLocaleString('pt-BR'),
      usuario: usuario.nome || usuario.name,
      acao: 'Técnico Atribuído',
      detalhes: `Técnico ${tecnico.nome || tecnico.name} atribuído ao chamado`
    });

    chamados[chamadoIndex] = normalizarChamado(chamado);

    if (salvarTabela('chamados', chamados)) {
      Toast.success(`Técnico ${tecnico.nome || tecnico.name} atribuído com sucesso!`);
      return true;
    }

    return false;
  } catch (error) {
    console.error('Erro ao atribuir técnico:', error);
    Toast.error('Erro ao atribuir técnico');
    return false;
  }
};

/**
 * Lista chamados por cliente
 * @param {number} clienteId - ID do cliente
 * @returns {Array} Array de chamados do cliente
 */
export const listarPorCliente = (clienteId) => {
  try {
    const chamados = getTabela('chamados');
    return chamados
      .filter(c => c.clienteId === parseInt(clienteId) || c.solicitanteId === parseInt(clienteId))
      .map(normalizarChamado);
  } catch (error) {
    console.error('Erro ao listar chamados por cliente:', error);
    return [];
  }
};

/**
 * Lista chamados por técnico
 * @param {number} tecnicoId - ID do técnico
 * @returns {Array} Array de chamados do técnico
 */
export const listarPorTecnico = (tecnicoId) => {
  try {
    const chamados = getTabela('chamados');
    return chamados
      .filter(c => {
        const id = c.tecnicoId !== undefined ? c.tecnicoId : c.prestadorId;
        return id === parseInt(tecnicoId);
      })
      .map(normalizarChamado);
  } catch (error) {
    console.error('Erro ao listar chamados por técnico:', error);
    return [];
  }
};

/**
 * Busca chamado por ID
 * @param {number} chamadoId - ID do chamado
 * @returns {Object|null} Chamado encontrado ou null
 */
export const buscarPorId = (chamadoId) => {
  try {
    const chamados = getTabela('chamados');
    const chamado = chamados.find(c => c.id === parseInt(chamadoId));
    return chamado ? normalizarChamado(chamado) : null;
  } catch (error) {
    console.error('Erro ao buscar chamado:', error);
    return null;
  }
};

/**
 * Atualiza um chamado (edição geral)
 * @param {number} chamadoId - ID do chamado
 * @param {Object} atualizacoes - Objeto com campos a atualizar
 * @returns {boolean} true se atualizou com sucesso
 */
export const atualizar = (chamadoId, atualizacoes) => {
  try {
    const usuario = getUsuarioLogado();
    if (!usuario) {
      Toast.error('Usuário não autenticado');
      return false;
    }

    const chamados = getTabela('chamados');
    const index = chamados.findIndex(c => c.id === parseInt(chamadoId));
    
    if (index === -1) {
      Toast.error('Chamado não encontrado');
      return false;
    }

    const chamado = chamados[index];

    // Cliente só pode editar se status for "Aberto"
    if (usuario.tipo === 'cliente' || usuario.tipo === 'solicitante') {
      const statusNormalizado = chamado.status === 'Recente' || chamado.status === 'Em Aberto' 
        ? 'Aberto' 
        : chamado.status;
      
      if (statusNormalizado !== 'Aberto') {
        Toast.error('Apenas chamados abertos podem ser editados');
        return false;
      }

      // Cliente só pode editar seus próprios chamados
      if (chamado.clienteId !== usuario.id && chamado.solicitanteId !== usuario.id) {
        Toast.error('Você não tem permissão para editar este chamado');
        return false;
      }
    }

    // Aplicar atualizações
    Object.assign(chamado, atualizacoes);

    // Adicionar ao histórico
    if (!chamado.historico) chamado.historico = [];
    chamado.historico.push({
      data: new Date().toLocaleString('pt-BR'),
      usuario: usuario.nome || usuario.name,
      acao: 'Chamado Atualizado',
      detalhes: 'Informações do chamado foram atualizadas'
    });

    chamados[index] = normalizarChamado(chamado);

    if (salvarTabela('chamados', chamados)) {
      Toast.success('Chamado atualizado com sucesso!');
      return true;
    }

    return false;
  } catch (error) {
    console.error('Erro ao atualizar chamado:', error);
    Toast.error('Erro ao atualizar chamado');
    return false;
  }
};

/**
 * Adiciona observação a um chamado
 * @param {number} chamadoId - ID do chamado
 * @param {string} observacao - Texto da observação
 * @returns {boolean} true se adicionou com sucesso
 */
export const adicionarObservacao = (chamadoId, observacao) => {
  try {
    const usuario = getUsuarioLogado();
    if (!usuario) {
      Toast.error('Usuário não autenticado');
      return false;
    }

    if (!observacao || !observacao.trim()) {
      Toast.error('Observação não pode estar vazia');
      return false;
    }

    const chamados = getTabela('chamados');
    const index = chamados.findIndex(c => c.id === parseInt(chamadoId));
    
    if (index === -1) {
      Toast.error('Chamado não encontrado');
      return false;
    }

    const chamado = chamados[index];
    if (!chamado.observacoes) chamado.observacoes = [];
    
    // Adicionar observação com timestamp
    const observacaoCompleta = {
      texto: observacao.trim(),
      autor: usuario.nome || usuario.name,
      data: new Date().toLocaleString('pt-BR')
    };
    
    chamado.observacoes.push(observacaoCompleta);

    // Adicionar ao histórico
    if (!chamado.historico) chamado.historico = [];
    chamado.historico.push({
      data: new Date().toLocaleString('pt-BR'),
      usuario: usuario.nome || usuario.name,
      acao: 'Observação Adicionada',
      detalhes: observacao.trim()
    });

    chamados[index] = normalizarChamado(chamado);

    if (salvarTabela('chamados', chamados)) {
      Toast.success('Observação adicionada com sucesso!');
      return true;
    }

    return false;
  } catch (error) {
    console.error('Erro ao adicionar observação:', error);
    Toast.error('Erro ao adicionar observação');
    return false;
  }
};

/**
 * Lista todos os chamados (admin)
 * @returns {Array} Array com todos os chamados
 */
export const listarTodos = () => {
  try {
    const chamados = getTabela('chamados');
    return chamados.map(normalizarChamado);
  } catch (error) {
    console.error('Erro ao listar chamados:', error);
    return [];
  }
};

