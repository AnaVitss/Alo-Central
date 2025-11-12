/**
 * ARQUIVO PRINCIPAL
 * Ponto de entrada e funções globais
 */

// Inicializar dados padrão se necessário
function initDefaultData() {
    const users = DataManager.get('users');
    if (!users || users.length === 0) {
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
                name: 'Ana Vitória',
                email: 'admin@teste.com',
                password: '123456',
                type: 'admin',
                cpf: '111.222.333-44',
                phone: '(11) 99999-9999',
                address: 'Rua Admin, 1'
            }
        ];
        DataManager.set('users', defaultUsers);
    }
}

// Verificar autenticação em páginas protegidas
function checkAuth() {
    const currentPage = window.location.pathname;
    const currentPageName = currentPage.split('/').pop() || '';
    
    // Verificar se está logado usando as chaves especificadas
    const logado = localStorage.getItem('logado');
    const usuarioLogado = localStorage.getItem('usuarioLogado');
    
    let currentUser = null;
    if (logado === 'true' && usuarioLogado) {
        try {
            currentUser = JSON.parse(usuarioLogado);
        } catch (e) {
            console.error('Erro ao carregar usuário:', e);
            // Limpar dados inválidos
            localStorage.removeItem('logado');
            localStorage.removeItem('usuarioLogado');
        }
    }
    
    // Fallback para DataManager (compatibilidade)
    if (!currentUser) {
        currentUser = DataManager.get('currentUser');
    }
    
    // Páginas que não precisam de autenticação (index.html)
    if (currentPageName === 'index.html' || currentPageName === '' || currentPage.endsWith('/')) {
        // Se usuário já está logado e está na página de login, redirecionar
        // MAS apenas se não estiver no processo de verificação SMS
        const isVerifyingSMS = document.getElementById('smsForm') !== null || 
                               (window.authManager && window.authManager.isVerifyingSMS);
        
        if (logado === 'true' && currentUser && !isVerifyingSMS) {
            redirectByUserType(currentUser);
        }
        return;
    }
    
    // Páginas que precisam de autenticação
    if (logado !== 'true' || !currentUser) {
        window.location.replace('index.html');
        return;
    }
    
    // Verificar se usuário está na página correta
    redirectByUserType(currentUser, currentPage);
}

function redirectByUserType(user, currentPage = '') {
    // Se não há página atual especificada, redirecionar baseado no tipo
    if (!currentPage) {
        if (user.type === 'solicitante') {
            window.location.replace('dashboard.html');
        } else if (user.type === 'prestador') {
            window.location.replace('tecnico.html');
        } else if (user.type === 'admin') {
            window.location.replace('admin.html');
        }
        return;
    }
    
    // Verificar se usuário está na página correta
    if (user.type === 'solicitante') {
        if (!currentPage.includes('dashboard') && !currentPage.includes('novo-chamado') && !currentPage.includes('detalhe')) {
            window.location.replace('dashboard.html');
        }
    } else if (user.type === 'prestador') {
        if (!currentPage.includes('tecnico') && !currentPage.includes('detalhe')) {
            window.location.replace('tecnico.html');
        }
    } else if (user.type === 'admin') {
        if (!currentPage.includes('admin') && !currentPage.includes('detalhe')) {
            window.location.replace('admin.html');
        }
    }
}

// Atualizar informações do usuário no header
function updateUserInfo() {
    // Carregar do localStorage primeiro
    const usuarioLogado = localStorage.getItem('usuarioLogado');
    let user = null;
    
    if (usuarioLogado) {
        try {
            user = JSON.parse(usuarioLogado);
        } catch (e) {
            console.error('Erro ao carregar usuário:', e);
        }
    }
    
    // Fallback para DataManager
    if (!user) {
        user = DataManager.get('currentUser');
    }
    
    if (!user) return;
    
    const userNameEl = document.getElementById('userName');
    const userAvatarEl = document.getElementById('userAvatar');
    
    if (userNameEl) {
        userNameEl.textContent = user.name;
    }
    if (userAvatarEl) {
        userAvatarEl.textContent = user.name.charAt(0).toUpperCase();
    }
}

// Setup de navegação
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const href = link.getAttribute('href');
            if (href) {
                window.location.href = href;
            }
        });
    });
}

// Inicialização quando DOM estiver pronto
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        initDefaultData();
        checkAuth();
        updateUserInfo();
        setupNavigation();
    });
} else {
    initDefaultData();
    checkAuth();
    updateUserInfo();
    setupNavigation();
}

// Função global de logout
window.logout = function() {
    if (authManager) {
        authManager.logout();
    } else {
        // Remover as chaves do localStorage
        localStorage.removeItem('logado');
        localStorage.removeItem('usuarioLogado');
        DataManager.remove('currentUser');
        Toast.info('Logout realizado');
        setTimeout(() => {
            window.location.replace('index.html');
        }, 500);
    }
};

