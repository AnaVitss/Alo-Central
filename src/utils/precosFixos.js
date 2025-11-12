/**
 * Sistema de Preços Fixos
 * 
 * Gerencia preços fixos por tipo de chamado.
 * Apenas administradores podem modificar.
 */

import { DataManager } from './storage';

const PRECOS_FIXOS_KEY = 'precosFixos';

/**
 * Inicializa preços fixos padrão
 */
export const initPrecosFixos = () => {
  const precos = DataManager.get(PRECOS_FIXOS_KEY);
  
  if (!precos || precos.length === 0) {
    const precosPadrao = [
      {
        id: 1,
        tipoChamado: 'Hardware - Troca de Componentes',
        maoObra: '100,00',
        pecas: '0,00',
        total: '100,00',
        descricao: 'Troca de HD, SSD, RAM, fonte de energia',
        ativo: true
      },
      {
        id: 2,
        tipoChamado: 'Hardware - Diagnóstico e Reparo',
        maoObra: '80,00',
        pecas: '0,00',
        total: '80,00',
        descricao: 'Diagnóstico completo e reparo de hardware',
        ativo: true
      },
      {
        id: 3,
        tipoChamado: 'Hardware - Limpeza e Manutenção',
        maoObra: '60,00',
        pecas: '0,00',
        total: '60,00',
        descricao: 'Limpeza interna e troca de pasta térmica',
        ativo: true
      },
      {
        id: 4,
        tipoChamado: 'Software - Instalação de Sistema',
        maoObra: '120,00',
        pecas: '0,00',
        total: '120,00',
        descricao: 'Formatação e instalação de Windows/Linux',
        ativo: true
      },
      {
        id: 5,
        tipoChamado: 'Software - Remoção de Vírus',
        maoObra: '70,00',
        pecas: '0,00',
        total: '70,00',
        descricao: 'Remoção de vírus e malware',
        ativo: true
      },
      {
        id: 6,
        tipoChamado: 'Software - Configuração e Otimização',
        maoObra: '50,00',
        pecas: '0,00',
        total: '50,00',
        descricao: 'Configuração de redes, drivers e otimização',
        ativo: true
      }
    ];
    
    DataManager.set(PRECOS_FIXOS_KEY, precosPadrao);
    return precosPadrao;
  }
  
  return precos;
};

/**
 * Obter todos os preços fixos
 */
export const getPrecosFixos = () => {
  return DataManager.get(PRECOS_FIXOS_KEY) || [];
};

/**
 * Obter preço fixo por tipo de chamado
 */
export const getPrecoFixoPorTipo = (tipoChamado) => {
  const precos = getPrecosFixos();
  return precos.find(p => p.tipoChamado === tipoChamado && p.ativo);
};

/**
 * Criar novo preço fixo (apenas admin)
 */
export const criarPrecoFixo = (precoData) => {
  const precos = getPrecosFixos();
  const novoId = precos.length > 0 ? Math.max(...precos.map(p => p.id)) + 1 : 1;
  
  const novoPreco = {
    id: novoId,
    ...precoData,
    ativo: true
  };
  
  precos.push(novoPreco);
  DataManager.set(PRECOS_FIXOS_KEY, precos);
  return novoPreco;
};

/**
 * Atualizar preço fixo (apenas admin)
 */
export const atualizarPrecoFixo = (id, updates) => {
  const precos = getPrecosFixos();
  const index = precos.findIndex(p => p.id === id);
  
  if (index === -1) return null;
  
  precos[index] = { ...precos[index], ...updates };
  DataManager.set(PRECOS_FIXOS_KEY, precos);
  return precos[index];
};

/**
 * Excluir preço fixo (apenas admin)
 */
export const excluirPrecoFixo = (id) => {
  const precos = getPrecosFixos();
  const filtrados = precos.filter(p => p.id !== id);
  DataManager.set(PRECOS_FIXOS_KEY, filtrados);
  return true;
};

