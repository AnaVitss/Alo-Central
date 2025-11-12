/**
 * Módulo de Gerenciamento de Armazenamento Local Otimizado
 * Implementa funções profissionais para manipulação do localStorage
 * Com cache em memória para máxima velocidade
 * 
 * @module storage
 */

// Cache em memória para acesso ultra-rápido
const cache = new Map();
let cacheEnabled = true;

/**
 * Limpa o cache (útil após logout ou mudanças externas)
 */
export const limparCache = () => {
  cache.clear();
};

/**
 * Obtém uma tabela (array) do localStorage com cache
 * @param {string} tabela - Nome da tabela (chave no localStorage)
 * @param {boolean} useCache - Se deve usar cache (padrão: true)
 * @returns {Array} Array de objetos ou array vazio se não existir
 */
export const getTabela = (tabela, useCache = true) => {
  // Verificar cache primeiro
  if (useCache && cacheEnabled && cache.has(tabela)) {
    return cache.get(tabela);
  }
  
  try {
    const data = localStorage.getItem(tabela);
    if (!data) {
      const empty = [];
      if (useCache) cache.set(tabela, empty);
      return empty;
    }
    
    const parsed = JSON.parse(data);
    const result = Array.isArray(parsed) ? parsed : [];
    
    // Atualizar cache
    if (useCache) cache.set(tabela, result);
    
    return result;
  } catch (error) {
    console.error(`Erro ao ler tabela ${tabela}:`, error);
    const empty = [];
    if (useCache) cache.set(tabela, empty);
    return empty;
  }
};

/**
 * Salva uma tabela (array) no localStorage com atualização de cache
 * @param {string} tabela - Nome da tabela (chave no localStorage)
 * @param {Array} dados - Array de objetos para salvar
 * @returns {boolean} true se salvou com sucesso, false caso contrário
 */
export const salvarTabela = (tabela, dados) => {
  try {
    if (!Array.isArray(dados)) {
      console.error(`Erro: dados deve ser um array para a tabela ${tabela}`);
      return false;
    }
    
    // Salvar no localStorage (usar try-catch para quota exceeded)
    try {
      localStorage.setItem(tabela, JSON.stringify(dados));
    } catch (e) {
      if (e.name === 'QuotaExceededError') {
        console.error('LocalStorage cheio. Limpando cache...');
        limparCache();
        // Tentar novamente com dados menores
        localStorage.setItem(tabela, JSON.stringify(dados));
      } else {
        throw e;
      }
    }
    
    // Atualizar cache imediatamente
    cache.set(tabela, dados);
    
    return true;
  } catch (error) {
    console.error(`Erro ao salvar tabela ${tabela}:`, error);
    return false;
  }
};

/**
 * Gera um ID único para novos registros
 * @param {string} tabela - Nome da tabela para verificar IDs existentes
 * @returns {number} Novo ID único
 */
export const gerarId = (tabela) => {
  const dados = getTabela(tabela);
  if (dados.length === 0) return 1;
  const maxId = Math.max(...dados.map(item => item.id || 0));
  return maxId + 1;
};

/**
 * Mantém compatibilidade com código antigo
 * @deprecated Use getTabela e salvarTabela
 */
export const DataManager = {
  get(key) {
    const data = getTabela(key);
    return data.length > 0 ? data : null;
  },

  set(key, value) {
    if (Array.isArray(value)) {
      return salvarTabela(key, value);
    }
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error('Erro ao salvar dados:', error);
      return false;
    }
  },

  remove(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error('Erro ao remover dados:', error);
      return false;
    }
  },

  clear() {
    try {
      localStorage.clear();
      return true;
    } catch (error) {
      console.error('Erro ao limpar dados:', error);
      return false;
    }
  }
};

/**
 * Formatadores de dados
 */
export const Formatter = {
  formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('pt-BR');
  },

  formatCurrency(value) {
    if (!value) return 'R$ 0,00';
    const num = typeof value === 'string' 
      ? parseFloat(value.replace(/[^\d,]/g, '').replace(',', '.')) 
      : value;
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(num);
  },

  formatCPF(cpf) {
    if (!cpf) return '';
    return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  },

  formatPhone(phone) {
    if (!phone) return '';
    return phone.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  }
};
