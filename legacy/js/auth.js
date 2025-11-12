/**
 * MÓDULO DE AUTENTICAÇÃO
 * Gerencia login, cadastro e verificação em duas etapas
 */

class AuthManager {
    constructor() {
        this.currentUser = null;
        this.smsCode = null;
        this.isVerifyingSMS = false;
        this.init();
    }
    
    init() {
        this.loadCurrentUser();
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        // Tabs de login/cadastro
        document.querySelectorAll('.tab-btn')?.forEach(btn => {
            btn.addEventListener('click', () => {
                const tab = btn.dataset.tab;
                this.switchTab(tab);
            });
        });
        
        // Formulário de login
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }
        
        // Formulário de cadastro
        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleRegister();
            });
        }
        
        // Verificação SMS
        const smsForm = document.getElementById('smsForm');
        if (smsForm) {
            smsForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.verifySMSCode();
            });
        }
    }
    
    switchTab(tab) {
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tab);
        });
        document.querySelectorAll('.auth-form').forEach(form => {
            form.classList.toggle('active', form.id === `${tab}Form`);
        });
    }
    
    handleLogin() {
        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;
        
        // Validação
        if (!email || !password) {
            Toast.error('Preencha todos os campos');
            return;
        }
        
        if (!Validator.validateEmail(email)) {
            Validator.showFieldError(document.getElementById('loginEmail'), 'E-mail inválido');
            return;
        }
        
        // Buscar usuário
        const users = DataManager.get('users') || [];
        const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
        
        if (user) {
            // Simular verificação em duas etapas
            this.showSMSVerification(user);
        } else {
            Toast.error('E-mail ou senha incorretos!');
        }
    }
    
    showSMSVerification(user) {
        // Código SMS fixo para testes
        this.smsCode = '123456';
        this.pendingUser = user;
        this.isVerifyingSMS = true;
        
        // Mostrar tela de verificação
        const authCard = document.querySelector('.auth-card');
        if (authCard) {
            authCard.innerHTML = `
                <div class="auth-header">
                    <h1 class="logo">Alô Central</h1>
                    <p class="subtitle">Verificação em Duas Etapas</p>
                </div>
                <form id="smsForm" class="auth-form active">
                    <div class="sms-verification">
                        <p style="margin-bottom: 20px; color: var(--gray-600);">
                            Enviamos um código de verificação para o número cadastrado.
                        </p>
                        <p style="margin-bottom: 30px; color: var(--gray-600); font-size: 0.9rem;">
                            Digite o código de 6 dígitos recebido via SMS.
                        </p>
                        <div class="form-group">
                            <label>Digite o código recebido</label>
                            <div class="sms-code-input">
                                <input type="text" id="smsCode1" maxlength="1" pattern="[0-9]" required autofocus>
                                <input type="text" id="smsCode2" maxlength="1" pattern="[0-9]" required>
                                <input type="text" id="smsCode3" maxlength="1" pattern="[0-9]" required>
                                <input type="text" id="smsCode4" maxlength="1" pattern="[0-9]" required>
                                <input type="text" id="smsCode5" maxlength="1" pattern="[0-9]" required>
                                <input type="text" id="smsCode6" maxlength="1" pattern="[0-9]" required>
                            </div>
                        </div>
                        <button type="submit" class="btn btn-primary" id="verifySMSBtn">Verificar</button>
                        <button type="button" class="btn btn-secondary mt-2" onclick="location.reload()">Voltar</button>
                    </div>
                </form>
            `;
            
            // Auto-focus e navegação entre campos
            this.setupSMSCodeInputs();
            
            // Anexar event listener ao formulário SMS recém-criado
            const smsForm = document.getElementById('smsForm');
            if (smsForm) {
                smsForm.addEventListener('submit', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.verifySMSCode();
                    return false;
                });
            }
            
            // Também anexar ao botão diretamente como backup
            const verifyBtn = document.getElementById('verifySMSBtn');
            if (verifyBtn) {
                verifyBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.verifySMSCode();
                    return false;
                });
            }
        }
    }
    
    setupSMSCodeInputs() {
        const inputs = document.querySelectorAll('.sms-code-input input');
        inputs.forEach((input, index) => {
            input.addEventListener('input', (e) => {
                if (e.target.value && index < inputs.length - 1) {
                    inputs[index + 1].focus();
                } else if (e.target.value && index === inputs.length - 1) {
                    // Se preencheu o último campo, verificar automaticamente
                    setTimeout(() => {
                        this.verifySMSCode();
                    }, 100);
                }
            });
            
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Backspace' && !e.target.value && index > 0) {
                    inputs[index - 1].focus();
                } else if (e.key === 'Enter' && index === inputs.length - 1) {
                    // Enter no último campo = verificar
                    e.preventDefault();
                    this.verifySMSCode();
                }
            });
        });
    }
    
    verifySMSCode() {
        const inputs = document.querySelectorAll('.sms-code-input input');
        const enteredCode = Array.from(inputs).map(input => input.value).join('');
        
        if (enteredCode.length !== 6) {
            Toast.error('Digite o código completo');
            return false;
        }
        
        if (enteredCode === this.smsCode) {
            // Código correto - fazer login imediatamente
            this.completeLogin(this.pendingUser);
            return true;
        } else {
            Toast.error('Código inválido! Tente novamente.');
            inputs.forEach(input => {
                input.value = '';
                input.classList.add('error');
            });
            inputs[0].focus();
            return false;
        }
    }
    
    completeLogin(user) {
        if (!user) {
            console.error('Usuário não fornecido para login');
            return;
        }
        
        try {
            // Marcar que não está mais verificando SMS
            this.isVerifyingSMS = false;
            
            // Salvar usuário no localStorage com as chaves especificadas
            this.currentUser = user;
            localStorage.setItem('usuarioLogado', JSON.stringify(user));
            localStorage.setItem('logado', 'true');
            
            // Também manter compatibilidade com DataManager
            DataManager.set('currentUser', user);
            
            // Determinar página de destino
            let destination = '';
            if (user.type === 'solicitante') {
                destination = 'dashboard.html';
            } else if (user.type === 'prestador') {
                destination = 'tecnico.html';
            } else if (user.type === 'admin') {
                destination = 'admin.html';
            }
            
            // Mostrar mensagem de sucesso
            Toast.success('Login realizado com sucesso!');
            
            // Redirecionar imediatamente - usar abordagem direta e forçada
            if (destination) {
                // Limpar qualquer flag de verificação SMS
                this.isVerifyingSMS = false;
                
                // Forçar redirecionamento imediato - múltiplas tentativas
                try {
                    window.location.href = destination;
                } catch (e) {
                    console.error('Erro no redirecionamento:', e);
                    window.location = destination;
                }
                
                // Backup: se não redirecionou em 150ms, forçar novamente
                setTimeout(() => {
                    try {
                        const currentPath = window.location.pathname.toLowerCase();
                        const destName = destination.split('.')[0].toLowerCase();
                        if (currentPath.includes('index.html') || 
                            currentPath.endsWith('/') ||
                            (!currentPath.includes(destName) && currentPath !== '/')) {
                            window.location.replace(destination);
                        }
                    } catch (e) {
                        console.error('Erro no backup de redirecionamento:', e);
                        window.location = destination;
                    }
                }, 150);
            } else {
                console.error('Destino não determinado para tipo de usuário:', user.type);
                Toast.error('Erro: tipo de usuário não reconhecido');
            }
        } catch (error) {
            console.error('Erro ao completar login:', error);
            Toast.error('Erro ao fazer login. Tente novamente.');
        }
    }
    
    handleRegister() {
        const form = document.getElementById('registerForm');
        const rules = {
            registerName: { required: true, minLength: 3 },
            registerCpf: { required: true, cpf: true },
            registerEmail: { required: true, email: true },
            registerPhone: { required: true },
            registerAddress: { required: true },
            registerPassword: { required: true, minLength: 6 },
            registerType: { required: true }
        };
        
        if (!Validator.validateForm(form, rules)) {
            Toast.error('Por favor, corrija os erros no formulário');
            return;
        }
        
        const users = DataManager.get('users') || [];
        const email = document.getElementById('registerEmail').value.trim();
        
        // Verificar se email já existe
        if (users.find(u => u.email === email)) {
            Toast.error('Este e-mail já está cadastrado');
            Validator.showFieldError(document.getElementById('registerEmail'), 'E-mail já cadastrado');
            return;
        }
        
        // Criar novo usuário
        const newUser = {
            id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
            name: document.getElementById('registerName').value.trim(),
            cpf: document.getElementById('registerCpf').value,
            email: email,
            phone: document.getElementById('registerPhone').value,
            address: document.getElementById('registerAddress').value.trim(),
            password: document.getElementById('registerPassword').value,
            type: document.getElementById('registerType').value
        };
        
        if (newUser.type === 'prestador') {
            newUser.serviceType = 'Hardware - Diagnóstico'; // Default
        }
        
        users.push(newUser);
        DataManager.set('users', users);
        
        Toast.success('Cadastro realizado com sucesso!');
        
        setTimeout(() => {
            this.switchTab('login');
            document.getElementById('loginEmail').value = email;
            Toast.info('Agora você pode fazer login');
        }, 1500);
    }
    
    loadCurrentUser() {
        // Carregar do localStorage usando as chaves especificadas
        const logado = localStorage.getItem('logado');
        const usuarioLogado = localStorage.getItem('usuarioLogado');
        
        if (logado === 'true' && usuarioLogado) {
            try {
                this.currentUser = JSON.parse(usuarioLogado);
                // Manter compatibilidade com DataManager
                DataManager.set('currentUser', this.currentUser);
            } catch (e) {
                console.error('Erro ao carregar usuário:', e);
                this.currentUser = null;
            }
        } else {
            // Fallback para DataManager
            this.currentUser = DataManager.get('currentUser');
        }
    }
    
    logout() {
        if (confirm('Tem certeza que deseja sair?')) {
            // Remover as chaves do localStorage
            localStorage.removeItem('logado');
            localStorage.removeItem('usuarioLogado');
            
            // Também remover do DataManager para compatibilidade
            DataManager.remove('currentUser');
            this.currentUser = null;
            
            Toast.info('Logout realizado');
            setTimeout(() => {
                window.location.replace('index.html');
            }, 500);
        }
    }
    
    getCurrentUser() {
        // Priorizar localStorage
        const logado = localStorage.getItem('logado');
        const usuarioLogado = localStorage.getItem('usuarioLogado');
        
        if (logado === 'true' && usuarioLogado) {
            try {
                return JSON.parse(usuarioLogado);
            } catch (e) {
                console.error('Erro ao obter usuário:', e);
            }
        }
        
        // Fallback
        return this.currentUser || DataManager.get('currentUser');
    }
}

// Inicializar quando a página carregar
let authManager;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        authManager = new AuthManager();
    });
} else {
    authManager = new AuthManager();
}

// Exportar para uso global
window.authManager = authManager;

// Listener global para formulário SMS (caso seja criado dinamicamente)
document.addEventListener('submit', function(e) {
    if (e.target && e.target.id === 'smsForm') {
        e.preventDefault();
        e.stopPropagation();
        if (authManager) {
            authManager.verifySMSCode();
        }
        return false;
    }
});

// Listener global para botão de verificar SMS
document.addEventListener('click', function(e) {
    if (e.target && e.target.id === 'verifySMSBtn') {
        e.preventDefault();
        e.stopPropagation();
        if (authManager) {
            authManager.verifySMSCode();
        }
        return false;
    }
});

