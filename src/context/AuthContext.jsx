import React, { createContext, useContext, useState, useEffect } from 'react';
import { DataManager, getTabela } from '../utils/storage';
import { Toast } from '../utils/toast';
import { initDefaultData } from '../utils/initData';
import * as authModule from '../utils/auth';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isVerifyingSMS, setIsVerifyingSMS] = useState(false);
  const [pendingUser, setPendingUser] = useState(null);

  // Inicializar dados padrão e carregar usuário
  useEffect(() => {
    initDefaultData();
    
    const loadUser = () => {
      try {
        const logado = localStorage.getItem('logado');
        const usuarioLogado = localStorage.getItem('usuarioLogado');
        
        if (logado === 'true' && usuarioLogado) {
          const userData = JSON.parse(usuarioLogado);
          setUser(userData);
        }
      } catch (error) {
        console.error('Erro ao carregar usuário:', error);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  const login = (email, password) => {
    // Tentar primeiro com a estrutura nova (usuarios)
    const usuarios = getTabela('usuarios');
    let foundUser = usuarios.find(
      u => u.email.toLowerCase() === email.toLowerCase() && u.senha === password
    );

    // Se não encontrou, tentar estrutura antiga (users)
    if (!foundUser) {
      const users = DataManager.get('users') || [];
      foundUser = users.find(
        u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
      );
      
      // Converter para estrutura nova se encontrou
      if (foundUser) {
        foundUser = {
          ...foundUser,
          nome: foundUser.name || foundUser.nome,
          senha: foundUser.password || foundUser.senha,
          tipo: foundUser.type === 'solicitante' ? 'cliente' : 
                foundUser.type === 'prestador' ? 'tecnico' : foundUser.type
        };
      }
    }

    if (foundUser) {
      setPendingUser(foundUser);
      setIsVerifyingSMS(true);
      return true;
    } else {
      Toast.error('E-mail ou senha incorretos!');
      return false;
    }
  };

  const verifySMS = (code) => {
    // Código fixo para testes
    if (code === '123456' && pendingUser) {
      const userData = { ...pendingUser };
      
      // Usar módulo auth para salvar sessão
      localStorage.setItem('usuarioLogado', JSON.stringify(userData));
      localStorage.setItem('logado', 'true');
      
      setUser(userData);
      setIsVerifyingSMS(false);
      setPendingUser(null);
      
      Toast.success('Login realizado com sucesso! 🎉');
      
      // O redirecionamento será feito pelo componente Login usando useNavigate
      // Não fazer redirecionamento aqui para evitar window.location.href
      
      return true;
    } else {
      Toast.error('Código SMS inválido!');
      return false;
    }
  };

  const register = (userData) => {
    const users = DataManager.get('users') || [];
    
    // Verificar se email já existe
    if (users.some(u => u.email.toLowerCase() === userData.email.toLowerCase())) {
      Toast.error('Este e-mail já está cadastrado!');
      return false;
    }

    // Gerar novo ID
    const newId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
    
    const newUser = {
      id: newId,
      ...userData,
      type: userData.type || 'solicitante'
    };

    users.push(newUser);
    DataManager.set('users', users);
    
    Toast.success('Cadastro realizado com sucesso! 🎉');
    return true;
  };

  const logout = () => {
    if (authModule.logout()) {
      setUser(null);
      // Redirecionar usando React Router (será feito pelo componente)
    }
  };

  const updateUser = (updatedData) => {
    const updatedUser = { ...user, ...updatedData };
    localStorage.setItem('usuarioLogado', JSON.stringify(updatedUser));
    setUser(updatedUser);
    
    // Atualizar também na lista de usuários
    const users = DataManager.get('users') || [];
    const userIndex = users.findIndex(u => u.id === user.id);
    if (userIndex !== -1) {
      users[userIndex] = updatedUser;
      DataManager.set('users', users);
    }
  };

  const value = {
    user,
    loading,
    isVerifyingSMS,
    pendingUser,
    login,
    verifySMS,
    register,
    logout,
    updateUser,
    setUser
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

