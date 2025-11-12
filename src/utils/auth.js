/**
 * Módulo de Autenticação
 * Gerencia login, logout e validação de sessão
 * 
 * @module auth
 */

import { getTabela, salvarTabela } from './storage';
import { Toast } from './toast';

/**
 * Realiza login do usuário
 * @param {string} email - E-mail do usuário
 * @param {string} senha - Senha do usuário
 * @returns {Object|null} Objeto do usuário se login bem-sucedido, null caso contrário
 */
export const login = (email, senha) => {
  try {
    const usuarios = getTabela('usuarios');
    
    if (usuarios.length === 0) {
      Toast.error('Nenhum usuário cadastrado. Use os dados de teste.');
      return null;
    }

    // Buscar usuário por email e senha (suporta ambas estruturas)
    const usuario = usuarios.find(
      u => u.email.toLowerCase().trim() === email.toLowerCase().trim() && 
           (u.senha === senha || u.password === senha)
    );

    if (!usuario) {
      Toast.error('E-mail ou senha incorretos!');
      return null;
    }

    // Normalizar usuário para sessão (garantir compatibilidade)
    const usuarioSessao = {
      ...usuario,
      name: usuario.name || usuario.nome,
      nome: usuario.nome || usuario.name,
      password: usuario.password || usuario.senha,
      senha: usuario.senha || usuario.password,
      type: usuario.type || (usuario.tipo === 'cliente' ? 'solicitante' : usuario.tipo === 'tecnico' ? 'prestador' : usuario.tipo),
      tipo: usuario.tipo || (usuario.type === 'solicitante' ? 'cliente' : usuario.type === 'prestador' ? 'tecnico' : usuario.type)
    };
    
    // Salvar sessão
    localStorage.setItem('usuarioLogado', JSON.stringify(usuarioSessao));
    localStorage.setItem('logado', 'true');

    Toast.success(`Bem-vindo, ${usuarioSessao.name || usuarioSessao.nome}! 🎉`);
    return usuarioSessao;
  } catch (error) {
    console.error('Erro no login:', error);
    Toast.error('Erro ao realizar login. Tente novamente.');
    return null;
  }
};

/**
 * Realiza logout do usuário
 * Remove dados da sessão
 * NOTA: O redirecionamento deve ser feito pelo componente usando useNavigate
 */
export const logout = () => {
  try {
    localStorage.removeItem('usuarioLogado');
    localStorage.removeItem('logado');
    Toast.info('Logout realizado com sucesso');
    // Não fazer redirecionamento aqui - deixar para o componente
    return true;
  } catch (error) {
    console.error('Erro no logout:', error);
    Toast.error('Erro ao realizar logout');
    return false;
  }
};

/**
 * Obtém o usuário logado atual
 * @returns {Object|null} Objeto do usuário ou null se não estiver logado
 */
export const getUsuarioLogado = () => {
  try {
    const usuarioStr = localStorage.getItem('usuarioLogado');
    if (!usuarioStr) return null;
    return JSON.parse(usuarioStr);
  } catch (error) {
    console.error('Erro ao obter usuário logado:', error);
    return null;
  }
};

/**
 * Verifica se há um usuário logado
 * @returns {boolean} true se estiver logado, false caso contrário
 */
export const isLogado = () => {
  return !!localStorage.getItem('usuarioLogado');
};

/**
 * Valida sessão (sem redirecionamento)
 * NOTA: O redirecionamento deve ser feito pelo componente usando React Router
 * @returns {Object|null} Usuário logado ou null
 */
export const validarSessao = () => {
  return getUsuarioLogado();
};

/**
 * Retorna a rota correta baseado no tipo de usuário
 * NOTA: O redirecionamento deve ser feito pelo componente usando useNavigate do React Router
 * @param {Object} usuario - Objeto do usuário
 * @returns {string} Rota para redirecionar
 */
export const getRotaPorTipo = (usuario) => {
  if (!usuario || !usuario.tipo) return '/dashboard';

  const rotas = {
    cliente: '/dashboard',
    solicitante: '/dashboard',
    tecnico: '/tecnico',
    prestador: '/tecnico',
    admin: '/admin'
  };

  return rotas[usuario.tipo] || rotas[usuario.type] || '/dashboard';
};

/**
 * @deprecated Use getRotaPorTipo e useNavigate do React Router
 * Mantido apenas para compatibilidade
 */
export const redirecionarPorTipo = (usuario) => {
  // Não fazer nada - o redirecionamento será feito pelo componente
  console.warn('redirecionarPorTipo está deprecated. Use getRotaPorTipo e useNavigate.');
};

