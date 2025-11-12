import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Toast } from '../utils/toast';
import HeroSection from '../components/HeroSection';
import '../styles/components.css';
import '../styles/auth.css';
import '../styles/hero.css';

const Login = () => {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState(
    location.state?.showRegister ? 'register' : 'login'
  );
  const [smsCode, setSmsCode] = useState(['', '', '', '', '', '']);
  const { login, verifySMS, register, isVerifyingSMS, pendingUser, user } = useAuth();
  const navigate = useNavigate();

  // Se já estiver logado, redirecionar imediatamente
  useEffect(() => {
    if (user) {
      // Normalizar tipos para compatibilidade
      const tipo = user.tipo || user.type;
      if (tipo === 'solicitante' || tipo === 'cliente') {
        navigate('/dashboard', { replace: true });
      } else if (tipo === 'prestador' || tipo === 'tecnico') {
        navigate('/tecnico', { replace: true });
      } else if (tipo === 'admin') {
        navigate('/admin', { replace: true });
      }
    }
  }, [user, navigate]);

  const handleLogin = (e) => {
    e.preventDefault();
    const email = e.target.loginEmail.value.trim();
    const password = e.target.loginPassword.value;

    if (!email || !password) {
      Toast.error('Preencha todos os campos');
      return;
    }

    login(email, password);
  };

  const handleRegister = (e) => {
    e.preventDefault();
    const formData = {
      name: e.target.registerName.value.trim(),
      cpf: e.target.registerCpf.value.trim(),
      email: e.target.registerEmail.value.trim(),
      phone: e.target.registerPhone.value.trim(),
      address: e.target.registerAddress.value.trim(),
      password: e.target.registerPassword.value,
      type: 'solicitante'
    };

    if (register(formData)) {
      setActiveTab('login');
      e.target.reset();
    }
  };

  const handleSMSChange = (index, value) => {
    if (value.length > 1) return;
    
    const newCode = [...smsCode];
    newCode[index] = value;
    setSmsCode(newCode);

    // Auto avançar para próximo campo
    if (value && index < 5) {
      document.getElementById(`sms-${index + 1}`)?.focus();
    }

    // Auto verificar quando completar
    if (newCode.every(digit => digit) && newCode.join('').length === 6) {
      handleVerifySMS(newCode.join(''));
    }
  };

  const handleVerifySMS = (code = null) => {
    const codeToVerify = code || smsCode.join('');
    if (verifySMS(codeToVerify)) {
      // O redirecionamento será feito pelo useEffect que observa mudanças no `user`
      // Não precisa de setTimeout ou verificação de pendingUser
    } else {
      setSmsCode(['', '', '', '', '', '']);
      document.getElementById('sms-0')?.focus();
    }
  };

  // Se estiver verificando SMS, mostrar apenas o formulário de verificação
  if (isVerifyingSMS) {
    return (
      <div className="auth-container" style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: 'calc(100vh - 80px)',
        padding: '20px',
        marginTop: '80px'
      }}>
        <div className="card" style={{ maxWidth: '400px', width: '100%' }}>
          <div className="card-header">
            <h2 className="card-title">Verificação SMS</h2>
          </div>
          <p style={{ marginBottom: '24px', color: 'var(--gray-600)' }}>
            Digite o código de 6 dígitos enviado para seu telefone
          </p>
          <form onSubmit={(e) => { e.preventDefault(); handleVerifySMS(); }}>
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginBottom: '24px' }}>
              {smsCode.map((digit, index) => (
                <input
                  key={index}
                  id={`sms-${index}`}
                  type="text"
                  maxLength="1"
                  value={digit}
                  onChange={(e) => handleSMSChange(index, e.target.value)}
                  style={{
                    width: '48px',
                    height: '56px',
                    textAlign: 'center',
                    fontSize: '24px',
                    border: '2px solid var(--gray-300)',
                    borderRadius: 'var(--radius)',
                    fontWeight: '600'
                  }}
                  autoFocus={index === 0}
                />
              ))}
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Verificar
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Página principal com Hero Section e formulário de login
  return (
    <div className="login-page">
      {/* Hero Section */}
      <HeroSection />

      {/* Seção de Login/Cadastro */}
      <section id="login-section" className="login-section">
        <div className="login-container">
          <div className="card login-card">
            <div style={{ textAlign: 'center', marginBottom: '32px' }}>
              <h2 style={{ fontSize: '28px', fontWeight: '700', color: 'var(--primary-blue)', marginBottom: '8px' }}>
                Acesse sua conta
              </h2>
              <p style={{ color: 'var(--gray-600)' }}>Faça login ou crie uma conta para começar</p>
            </div>

            <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', borderBottom: '1px solid var(--gray-200)' }}>
              <button
                className={`btn ${activeTab === 'login' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setActiveTab('login')}
                style={{ flex: 1, borderRadius: '0', borderBottom: activeTab === 'login' ? '3px solid var(--primary-blue)' : 'none' }}
              >
                Entrar
              </button>
              <button
                className={`btn ${activeTab === 'register' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setActiveTab('register')}
                style={{ flex: 1, borderRadius: '0', borderBottom: activeTab === 'register' ? '3px solid var(--primary-blue)' : 'none' }}
              >
                Cadastrar
              </button>
            </div>

            {activeTab === 'login' ? (
              <form onSubmit={handleLogin}>
                <div className="form-group">
                  <label htmlFor="loginEmail">E-mail</label>
                  <input type="email" id="loginEmail" name="loginEmail" required placeholder="seu@email.com" />
                </div>
                <div className="form-group">
                  <label htmlFor="loginPassword">Senha</label>
                  <input type="password" id="loginPassword" name="loginPassword" required placeholder="••••••••" />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  Entrar
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister}>
                <div className="form-group">
                  <label htmlFor="registerName">Nome Completo</label>
                  <input type="text" id="registerName" name="registerName" required placeholder="Lívia de Queiroz" />
                </div>
                <div className="form-group">
                  <label htmlFor="registerCpf">CPF</label>
                  <input type="text" id="registerCpf" name="registerCpf" required placeholder="000.000.000-00" />
                </div>
                <div className="form-group">
                  <label htmlFor="registerEmail">E-mail</label>
                  <input type="email" id="registerEmail" name="registerEmail" required placeholder="seu@email.com" />
                </div>
                <div className="form-group">
                  <label htmlFor="registerPhone">Telefone</label>
                  <input type="text" id="registerPhone" name="registerPhone" required placeholder="(11) 99999-9999" />
                </div>
                <div className="form-group">
                  <label htmlFor="registerAddress">Endereço</label>
                  <input type="text" id="registerAddress" name="registerAddress" required placeholder="Rua, Número, Bairro" />
                </div>
                <div className="form-group">
                  <label htmlFor="registerPassword">Senha</label>
                  <input type="password" id="registerPassword" name="registerPassword" required placeholder="••••••••" />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  Cadastrar
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Login;

