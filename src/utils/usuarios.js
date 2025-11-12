/**
 * Módulo de Gerenciamento de Usuários
 * Implementa todas as operações CRUD para usuários
 * 
 * @module usuarios
 */

import { getTabela, salvarTabela, gerarId, limparCache, DataManager } from './storage';
import { Toast } from './toast';
import { getUsuarioLogado } from './auth';

/**
 * Normaliza estrutura de usuário para compatibilidade
 * @param {Object} usuario - Objeto do usuário
 * @returns {Object} Usuário normalizado (novo objeto, não modifica o original)
 */
const normalizarUsuario = (usuario) => {
  // Criar novo objeto para não modificar o original
  const normalizado = { ...usuario };
  
  // Se já tem name, manter; senão usar nome
  if (!normalizado.name && normalizado.nome) {
    normalizado.name = normalizado.nome;
  }
  if (!normalizado.nome && normalizado.name) {
    normalizado.nome = normalizado.name;
  }
  
  // Se já tem password, manter; senão usar senha
  if (!normalizado.password && normalizado.senha) {
    normalizado.password = normalizado.senha;
  }
  if (!normalizado.senha && normalizado.password) {
    normalizado.senha = normalizado.password;
  }
  
  // Normalizar tipo
  if (normalizado.type === 'solicitante' && !normalizado.tipo) {
    normalizado.tipo = 'cliente';
  } else if (normalizado.type === 'prestador' && !normalizado.tipo) {
    normalizado.tipo = 'tecnico';
  } else if (normalizado.type === 'admin' && !normalizado.tipo) {
    normalizado.tipo = 'admin';
  } else if (normalizado.tipo === 'cliente' && !normalizado.type) {
    normalizado.type = 'solicitante';
  } else if (normalizado.tipo === 'tecnico' && !normalizado.type) {
    normalizado.type = 'prestador';
  } else if (normalizado.tipo === 'admin' && !normalizado.type) {
    normalizado.type = 'admin';
  }
  
  return normalizado;
};

/**
 * Inicializa os usuários base do sistema
 * Adiciona os 3 usuários iniciais se a lista estiver vazia
 * @returns {boolean} true se inicializou, false caso contrário
 */
export const inicializarUsuariosBase = () => {
  try {
    const usuarios = getTabela('usuarios');
    
    if (usuarios.length > 0) {
      return false; // Já existe usuários
    }
    
    const defaultUsers = [
      {
        id: 1,
        name: 'Lívia de Queiroz',
        email: 'solicitante@teste.com',
        password: '123456',
        type: 'solicitante',
        cpf: '123.456.789-00',
        phone: '(11) 98765-4321',
        address: 'Rua das Flores, 123'
      },
      {
        id: 2,
        name: 'Sofia Natali',
        email: 'prestador@teste.com',
        password: '123456',
        type: 'prestador',
        serviceType: 'Hardware - Diagnóstico',
        cpf: '987.654.321-00',
        phone: '(11) 91234-5678',
        address: 'Av. Principal, 456'
      },
      {
        id: 3,
        name: 'Admin Ana Vitória',
        email: 'admin@teste.com',
        password: '123456',
        type: 'admin',
        cpf: '111.222.333-44',
        phone: '(11) 99999-9999',
        address: 'Rua Admin, 1'
      }
    ];
    
    // Salvar na estrutura nova (usuarios) com compatibilidade
    const usuariosFormatados = defaultUsers.map(u => {
      const usuario = {
        ...u,
        nome: u.name,
        senha: u.password,
        tipo: u.type === 'solicitante' ? 'cliente' : u.type === 'prestador' ? 'tecnico' : u.type
      };
      return normalizarUsuario(usuario);
    });
    
    salvarTabela('usuarios', usuariosFormatados);
    
    // Manter compatibilidade (users) - salvar também na chave 'users'
    try {
      DataManager.set('users', defaultUsers);
    } catch (err) {
      console.warn('Erro ao salvar users (compatibilidade):', err);
    }
    
    return true;
  } catch (error) {
    console.error('Erro ao inicializar usuários base:', error);
    // Não lançar erro para não quebrar a aplicação
    return false;
  }
};

/**
 * Lista todos os usuários
 * @returns {Array} Array de usuários
 */
export const listarUsuarios = () => {
  try {
    const usuarios = getTabela('usuarios');
    const users = getTabela('users');
    
    // Combinar e normalizar
    const todosUsuarios = [...usuarios, ...users]
      .map(normalizarUsuario)
      .filter((u, index, self) => 
        index === self.findIndex(us => us.id === u.id)
      );
    
    return todosUsuarios;
  } catch (error) {
    console.error('Erro ao listar usuários:', error);
    return [];
  }
};

/**
 * Busca usuário por ID
 * @param {number} id - ID do usuário
 * @returns {Object|null} Usuário encontrado ou null
 */
export const buscarUsuarioPorId = (id) => {
  try {
    const usuarios = listarUsuarios();
    return usuarios.find(u => u.id === parseInt(id)) || null;
  } catch (error) {
    console.error('Erro ao buscar usuário:', error);
    return null;
  }
};

/**
 * Busca usuário por email
 * @param {string} email - E-mail do usuário
 * @returns {Object|null} Usuário encontrado ou null
 */
export const buscarUsuarioPorEmail = (email) => {
  try {
    const usuarios = listarUsuarios();
    return usuarios.find(u => 
      u.email.toLowerCase().trim() === email.toLowerCase().trim()
    ) || null;
  } catch (error) {
    console.error('Erro ao buscar usuário por email:', error);
    return null;
  }
};

/**
 * Cria um novo usuário
 * @param {Object} dadosUsuario - Dados do usuário {name, email, password, type, cpf, phone, address, serviceType?}
 * @returns {Object|null} Usuário criado ou null em caso de erro
 */
export const criarUsuario = (dadosUsuario) => {
  try {
    // Validar dados obrigatórios
    if (!dadosUsuario.name || !dadosUsuario.email || !dadosUsuario.password || !dadosUsuario.type) {
      Toast.error('Preencha todos os campos obrigatórios (nome, email, senha, tipo)');
      return null;
    }
    
    // Verificar se email já existe
    const usuarios = listarUsuarios();
    if (usuarios.some(u => u.email.toLowerCase().trim() === dadosUsuario.email.toLowerCase().trim())) {
      Toast.error('Este e-mail já está cadastrado!');
      return null;
    }
    
    // Gerar novo ID
    const novoId = gerarId('usuarios');
    
    // Criar usuário normalizado
    const novoUsuario = normalizarUsuario({
      id: novoId,
      name: dadosUsuario.name.trim(),
      email: dadosUsuario.email.toLowerCase().trim(),
      password: dadosUsuario.password,
      type: dadosUsuario.type,
      cpf: dadosUsuario.cpf || '',
      phone: dadosUsuario.phone || '',
      address: dadosUsuario.address || '',
      serviceType: dadosUsuario.serviceType || null,
      nome: dadosUsuario.name.trim(),
      senha: dadosUsuario.password,
      tipo: dadosUsuario.type === 'solicitante' ? 'cliente' : 
            dadosUsuario.type === 'prestador' ? 'tecnico' : 
            dadosUsuario.type
    });
    
    // Adicionar à lista
    const usuariosAtual = getTabela('usuarios');
    usuariosAtual.push(novoUsuario);
    salvarTabela('usuarios', usuariosAtual);
    
    // Atualizar cache
    limparCache();
    
    Toast.success('Usuário criado com sucesso! ✅');
    return novoUsuario;
  } catch (error) {
    console.error('Erro ao criar usuário:', error);
    Toast.error('Erro ao criar usuário. Tente novamente.');
    return null;
  }
};

/**
 * Edita um usuário existente
 * @param {number} id - ID do usuário
 * @param {Object} novosDados - Dados atualizados
 * @returns {boolean} true se atualizou com sucesso
 */
export const editarUsuario = (id, novosDados) => {
  try {
    const usuarioLogado = getUsuarioLogado();
    if (!usuarioLogado) {
      Toast.error('Usuário não autenticado');
      return false;
    }
    
    // Verificar permissões
    const isAdmin = usuarioLogado.type === 'admin' || usuarioLogado.tipo === 'admin';
    const isProprioPerfil = usuarioLogado.id === parseInt(id);
    
    if (!isAdmin && !isProprioPerfil) {
      Toast.error('Você não tem permissão para editar este usuário');
      return false;
    }
    
    const usuarios = getTabela('usuarios');
    const index = usuarios.findIndex(u => u.id === parseInt(id));
    
    if (index === -1) {
      Toast.error('Usuário não encontrado');
      return false;
    }
    
    const usuario = usuarios[index];
    
    // Validar email único (se estiver alterando)
    if (novosDados.email && novosDados.email !== usuario.email) {
      const usuariosAtual = listarUsuarios();
      if (usuariosAtual.some(u => u.id !== parseInt(id) && u.email.toLowerCase().trim() === novosDados.email.toLowerCase().trim())) {
        Toast.error('Este e-mail já está em uso por outro usuário!');
        return false;
      }
    }
    
    // Atualizar dados (preservar campos não alterados)
    const usuarioAtualizado = normalizarUsuario({
      ...usuario,
      ...novosDados,
      id: usuario.id, // Preservar ID
      // Manter compatibilidade
      nome: novosDados.name || novosDados.nome || usuario.name || usuario.nome,
      senha: novosDados.password || novosDados.senha || usuario.password || usuario.senha,
      tipo: novosDados.type === 'solicitante' ? 'cliente' : 
            novosDados.type === 'prestador' ? 'tecnico' : 
            novosDados.type || usuario.tipo,
      name: novosDados.name || novosDados.nome || usuario.name || usuario.nome,
      password: novosDados.password || novosDados.senha || usuario.password || usuario.senha,
      type: novosDados.type || usuario.type
    });
    
    usuarios[index] = usuarioAtualizado;
    salvarTabela('usuarios', usuarios);
    
    // Se for o próprio perfil, atualizar sessão
    if (isProprioPerfil) {
      // Normalizar para sessão (garantir compatibilidade)
      const usuarioSessao = {
        ...usuarioAtualizado,
        name: usuarioAtualizado.name || usuarioAtualizado.nome,
        nome: usuarioAtualizado.nome || usuarioAtualizado.name,
        password: usuarioAtualizado.password || usuarioAtualizado.senha,
        senha: usuarioAtualizado.senha || usuarioAtualizado.password,
        type: usuarioAtualizado.type || (usuarioAtualizado.tipo === 'cliente' ? 'solicitante' : usuarioAtualizado.tipo === 'tecnico' ? 'prestador' : usuarioAtualizado.tipo),
        tipo: usuarioAtualizado.tipo || (usuarioAtualizado.type === 'solicitante' ? 'cliente' : usuarioAtualizado.type === 'prestador' ? 'tecnico' : usuarioAtualizado.type)
      };
      localStorage.setItem('usuarioLogado', JSON.stringify(usuarioSessao));
      
      // Disparar evento para atualizar contexto React
      window.dispatchEvent(new Event('storage'));
    }
    
    // Limpar cache
    limparCache();
    
    Toast.success('Usuário atualizado com sucesso! ✅');
    return true;
  } catch (error) {
    console.error('Erro ao editar usuário:', error);
    Toast.error('Erro ao atualizar usuário. Tente novamente.');
    return false;
  }
};

/**
 * Exclui um usuário
 * @param {number} id - ID do usuário
 * @returns {boolean} true se excluiu com sucesso
 */
export const excluirUsuario = (id) => {
  try {
    const usuarioLogado = getUsuarioLogado();
    if (!usuarioLogado || (usuarioLogado.type !== 'admin' && usuarioLogado.tipo !== 'admin')) {
      Toast.error('Apenas administradores podem excluir usuários');
      return false;
    }
    
    // Não permitir excluir a si mesmo
    if (usuarioLogado.id === parseInt(id)) {
      Toast.error('Você não pode excluir sua própria conta');
      return false;
    }
    
    const usuarios = getTabela('usuarios');
    const index = usuarios.findIndex(u => u.id === parseInt(id));
    
    if (index === -1) {
      Toast.error('Usuário não encontrado');
      return false;
    }
    
    const usuario = usuarios[index];
    
    // Verificar se usuário tem chamados abertos
    const chamados = getTabela('chamados');
    const chamadosAbertos = chamados.filter(c => {
      const statusNormalizado = c.status === 'Recente' || c.status === 'Em Aberto' ? 'Aberto' : c.status;
      return (c.clienteId === parseInt(id) || c.tecnicoId === parseInt(id)) && 
             statusNormalizado !== 'Concluído' && statusNormalizado !== 'Cancelado';
    });
    
    if (chamadosAbertos.length > 0) {
      Toast.error(`Não é possível excluir usuário com ${chamadosAbertos.length} chamado(s) aberto(s)`);
      return false;
    }
    
    // Remover usuário
    usuarios.splice(index, 1);
    salvarTabela('usuarios', usuarios);
    
    // Limpar cache
    limparCache();
    
    Toast.success('Usuário excluído com sucesso! 🗑️');
    return true;
  } catch (error) {
    console.error('Erro ao excluir usuário:', error);
    Toast.error('Erro ao excluir usuário. Tente novamente.');
    return false;
  }
};

/**
 * Atualiza o perfil do usuário logado
 * @param {Object} dados - Dados atualizados
 * @returns {boolean} true se atualizou com sucesso
 */
export const atualizarPerfilLogado = (dados) => {
  try {
    const usuarioLogado = getUsuarioLogado();
    if (!usuarioLogado) {
      Toast.error('Usuário não autenticado');
      return false;
    }
    
    return editarUsuario(usuarioLogado.id, dados);
  } catch (error) {
    console.error('Erro ao atualizar perfil:', error);
    Toast.error('Erro ao atualizar perfil. Tente novamente.');
    return false;
  }
};

/**
 * Altera a senha do usuário
 * @param {number} id - ID do usuário
 * @param {string} novaSenha - Nova senha
 * @param {string} senhaAtual - Senha atual (opcional, apenas para próprio perfil)
 * @returns {boolean} true se alterou com sucesso
 */
export const alterarSenha = (id, novaSenha, senhaAtual = null) => {
  try {
    const usuarioLogado = getUsuarioLogado();
    if (!usuarioLogado) {
      Toast.error('Usuário não autenticado');
      return false;
    }
    
    const isAdmin = usuarioLogado.type === 'admin' || usuarioLogado.tipo === 'admin';
    const isProprioPerfil = usuarioLogado.id === parseInt(id);
    
    // Se for o próprio perfil, verificar senha atual
    if (isProprioPerfil && !isAdmin && senhaAtual) {
      const usuario = buscarUsuarioPorId(id);
      if (!usuario || (usuario.password !== senhaAtual && usuario.senha !== senhaAtual)) {
        Toast.error('Senha atual incorreta');
        return false;
      }
    }
    
    if (!isAdmin && !isProprioPerfil) {
      Toast.error('Você não tem permissão para alterar a senha deste usuário');
      return false;
    }
    
    if (!novaSenha || novaSenha.length < 4) {
      Toast.error('A senha deve ter no mínimo 4 caracteres');
      return false;
    }
    
    return editarUsuario(id, { 
      password: novaSenha, 
      senha: novaSenha 
    });
  } catch (error) {
    console.error('Erro ao alterar senha:', error);
    Toast.error('Erro ao alterar senha. Tente novamente.');
    return false;
  }
};

