/**
 * SISTEMA DE NAVEGAÇÃO
 * Gerencia navegação consistente entre páginas
 * Baseado nas 10 Heurísticas de Nielsen
 */

class NavigationManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupNavigation();
        this.setupBackButtons();
        this.setupLoadingStates();
        this.initMobileMenu();
    }

    /**
     * Inicializa menu mobile
     */
    initMobileMenu() {
        // Usa o método do Components se disponível
        if (typeof Components !== 'undefined' && Components.initMobileMenu) {
            Components.initMobileMenu();
        }
    }

    /**
     * Configura navegação baseada no tipo de usuário
     */
    setupNavigation() {
        const usuarioLogado = localStorage.getItem('usuarioLogado');
        if (!usuarioLogado) return;

        try {
            const user = JSON.parse(usuarioLogado);
            this.renderNavigation(user.type);
        } catch (e) {
            console.error('Erro ao carregar navegação:', e);
        }
    }

    /**
     * Renderiza menu de navegação baseado no tipo de usuário
     */
    renderNavigation(userType) {
        const navMenu = document.querySelector('.nav-menu');
        if (!navMenu) return;

        const currentPage = window.location.pathname.split('/').pop() || 'dashboard.html';
        
        let navItems = [];

        if (userType === 'solicitante') {
            navItems = [
                { href: 'dashboard.html', icon: '🏠', label: 'Início', id: 'nav-home' },
                { href: 'novo-chamado.html', icon: '➕', label: 'Novo Chamado', id: 'nav-novo' },
                { href: 'dashboard.html#chamados', icon: '📋', label: 'Meus Chamados', id: 'nav-chamados' },
                { href: 'perfil.html', icon: '👤', label: 'Meu Perfil', id: 'nav-perfil' }
            ];
        } else if (userType === 'prestador') {
            navItems = [
                { href: 'tecnico.html', icon: '🏠', label: 'Início', id: 'nav-home' },
                { href: 'tecnico.html#chamados', icon: '📋', label: 'Meus Chamados', id: 'nav-chamados' },
                { href: 'perfil.html', icon: '👤', label: 'Meu Perfil', id: 'nav-perfil' }
            ];
        } else if (userType === 'admin') {
            navItems = [
                { href: 'admin.html', icon: '🏠', label: 'Início', id: 'nav-home' },
                { href: 'admin.html#relatorios', icon: '📊', label: 'Relatórios', id: 'nav-relatorios' },
                { href: 'perfil.html', icon: '👤', label: 'Meu Perfil', id: 'nav-perfil' }
            ];
        }

        // Adicionar botão hamburguer se não existir
        if (!navMenu.querySelector('.menu-toggle')) {
            const menuToggle = document.createElement('button');
            menuToggle.className = 'menu-toggle';
            menuToggle.id = 'menuToggle';
            menuToggle.setAttribute('aria-label', 'Toggle menu');
            menuToggle.innerHTML = '<span></span><span></span><span></span>';
            navMenu.insertBefore(menuToggle, navMenu.firstChild);
        }

        const navList = navMenu.querySelector('.nav-list') || document.createElement('ul');
        navList.className = 'nav-list';
        navList.id = 'navList';
        navList.innerHTML = navItems.map(item => {
            const isActive = currentPage === item.href || 
                           (item.href.includes('#') && currentPage.includes(item.href.split('#')[0]));
            return `
                <li class="nav-item">
                    <a href="${item.href}" class="nav-link ${isActive ? 'active' : ''}" id="${item.id}">
                        <span class="nav-icon">${item.icon}</span>
                        <span class="nav-label">${item.label}</span>
                    </a>
                </li>
            `;
        }).join('');

        if (!navMenu.querySelector('.nav-list')) {
            navMenu.appendChild(navList);
        }
    }

    /**
     * Adiciona botões "Voltar" em páginas apropriadas
     */
    setupBackButtons() {
        const pagesWithBack = ['novo-chamado.html', 'detalhe.html', 'perfil.html'];
        const currentPage = window.location.pathname.split('/').pop() || 'dashboard.html';
        
        if (pagesWithBack.includes(currentPage)) {
            const mainContainer = document.querySelector('.main-container');
            if (mainContainer && !document.querySelector('.back-button-container')) {
                const backContainer = document.createElement('div');
                backContainer.className = 'back-button-container';
                backContainer.innerHTML = `
                    <button class="btn btn-secondary btn-back" onclick="navigationManager.goBack()">
                        <span class="btn-icon">←</span>
                        <span>Voltar</span>
                    </button>
                `;
                mainContainer.insertBefore(backContainer, mainContainer.firstChild);
            }
        }
    }

    /**
     * Navega para página anterior ou dashboard
     */
    goBack() {
        if (window.history.length > 1) {
            window.history.back();
        } else {
            const usuarioLogado = localStorage.getItem('usuarioLogado');
            if (usuarioLogado) {
                try {
                    const user = JSON.parse(usuarioLogado);
                    if (user.type === 'solicitante') {
                        window.location.href = 'dashboard.html';
                    } else if (user.type === 'prestador') {
                        window.location.href = 'tecnico.html';
                    } else if (user.type === 'admin') {
                        window.location.href = 'admin.html';
                    }
                } catch (e) {
                    window.location.href = 'dashboard.html';
                }
            } else {
                window.location.href = 'index.html';
            }
        }
    }

    /**
     * Configura estados de loading em botões
     */
    setupLoadingStates() {
        // Adiciona loading state em formulários
        document.addEventListener('submit', (e) => {
            const form = e.target;
            const submitBtn = form.querySelector('button[type="submit"]');
            
            if (submitBtn && !submitBtn.classList.contains('loading')) {
                submitBtn.classList.add('loading');
                submitBtn.disabled = true;
                
                // Remove loading após 5 segundos (timeout de segurança)
                setTimeout(() => {
                    submitBtn.classList.remove('loading');
                    submitBtn.disabled = false;
                }, 5000);
            }
        });
    }

    /**
     * Adiciona breadcrumb em páginas apropriadas
     */
    addBreadcrumb(items) {
        const mainContainer = document.querySelector('.main-container');
        if (!mainContainer) return;

        const breadcrumb = document.createElement('nav');
        breadcrumb.className = 'breadcrumb';
        breadcrumb.setAttribute('aria-label', 'Breadcrumb');
        
        breadcrumb.innerHTML = `
            <ol class="breadcrumb-list">
                ${items.map((item, index) => `
                    <li class="breadcrumb-item ${index === items.length - 1 ? 'active' : ''}">
                        ${index < items.length - 1 ? `<a href="${item.href}">${item.label}</a>` : `<span>${item.label}</span>`}
                    </li>
                `).join('')}
            </ol>
        `;

        const firstChild = mainContainer.firstChild;
        if (firstChild) {
            mainContainer.insertBefore(breadcrumb, firstChild);
        } else {
            mainContainer.appendChild(breadcrumb);
        }
    }
}

// Inicializar navegação
let navigationManager;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        navigationManager = new NavigationManager();
    });
} else {
    navigationManager = new NavigationManager();
}

window.navigationManager = navigationManager;

