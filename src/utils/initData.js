import { getTabela, salvarTabela, DataManager } from './storage';
import { initPrecosFixos } from './precosFixos';
import { inicializarUsuariosBase } from './usuarios';

/**
 * Inicializa dados padrão do sistema
 * Cria usuários de teste e garante estrutura correta
 */
export const initDefaultData = () => {
  try {
    // Inicializar preços fixos
    initPrecosFixos();
    
    // Inicializar usuários base (usando módulo de usuários)
    inicializarUsuariosBase();
    
    // Garantir que chamados existam
    const chamados = getTabela('chamados');
    if (chamados.length === 0) {
      // Chamados serão criados dinamicamente pelos usuários
      salvarTabela('chamados', []);
    }
  } catch (error) {
    console.error('Erro ao inicializar dados padrão:', error);
    // Não lançar erro para não quebrar a aplicação
  }
};

