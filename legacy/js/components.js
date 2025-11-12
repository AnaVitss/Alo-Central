/**
 * COMPONENTES REUTILIZÁVEIS - ARQUIVO PRINCIPAL
 * 
 * Este arquivo carrega e centraliza todos os componentes modulares
 * organizados na pasta js/components/
 * 
 * ESTRUTURA:
 * - js/components/header.js  → Componente de cabeçalho
 * - js/components/menu.js    → Componente de menu de navegação
 * - js/components/buttons.js → Componente de botões padrão
 * - js/components/index.js   → Classe principal que unifica tudo
 * 
 * USO:
 * - Components.renderLayout(user, currentPage) → Renderiza header + menu
 * - Components.createButton(...) → Cria botão padrão
 * - Components.handleLogout() → Faz logout com confirmação
 */

// Carrega os componentes modulares
// Em um ambiente real com módulos ES6, usaria: import { HeaderComponent } from './components/header.js'

/**
 * CLASSE PRINCIPAL: Components
 * 
 * Fornece uma interface unificada para todos os componentes
 * e mantém compatibilidade com o código existente
 */
class Components {
    /**
     * Renderiza o cabeçalho na página
     * 
     * @param {Object} user - Dados do usuário logado
     */
    static renderHeader(user) {
        // Se HeaderComponent estiver disponível, usa ele
        if (typeof HeaderComponent !== 'undefined') {
            HeaderComponent.render(user);
        } else {
            // Fallback: cria HTML básico
            const header = this.createHeader(user);
            const existing = document.querySelector('.dashboard-header');
            if (existing) {
                existing.outerHTML = header;
            } else {
                document.body.insertAdjacentHTML('afterbegin', header);
            }
        }
    }

    /**
     * Renderiza o menu de navegação na página
     * 
     * @param {string} userType - Tipo de usuário
     * @param {string} currentPage - Página atual
     */
    static renderMenu(userType, currentPage = '') {
        // Se MenuComponent estiver disponível, usa ele
        if (typeof MenuComponent !== 'undefined') {
            MenuComponent.render(userType, currentPage);
        } else {
            // Fallback: cria HTML básico
            const menu = this.createNavigation(userType, currentPage);
            const existing = document.querySelector('.nav-menu');
            if (existing) {
                existing.outerHTML = menu;
            } else {
                const header = document.querySelector('.dashboard-header');
                if (header) {
                    header.insertAdjacentHTML('afterend', menu);
                } else {
                    document.body.insertAdjacentHTML('afterbegin', menu);
                }
            }
            
            // Inicializa menu mobile
            this.initMobileMenu();
        }
    }

    /**
     * Renderiza cabeçalho e menu juntos
     * 
     * @param {Object} user - Dados do usuário
     * @param {string} currentPage - Página atual
     */
    static renderLayout(user, currentPage = '') {
        this.renderHeader(user);
        if (user && user.type) {
            this.renderMenu(user.type, currentPage);
        }
    }

    /**
     * Cria um botão usando o ButtonComponent
     * 
     * @param {string} text - Texto do botão
     * @param {string} type - Tipo do botão
     * @param {Function|string} onClick - Ação ao clicar
     * @param {Object} options - Opções adicionais
     * @returns {string} - HTML do botão
     */
    static createButton(text, type = 'primary', onClick = null, options = {}) {
        // Se ButtonComponent estiver disponível, usa ele
        if (typeof ButtonComponent !== 'undefined') {
            return ButtonComponent.create(text, type, onClick, options);
        }
        
        // Fallback: implementação básica
        const { disabled = false, loading = false, icon = '', className = '' } = options;
        const btnClass = `btn btn-${type} ${loading ? 'loading' : ''} ${className}`.trim();
        const iconHtml = icon ? `<span class="btn-icon">${icon}</span>` : '';
        
        return `
            <button class="${btnClass}" 
                    ${disabled ? 'disabled' : ''} 
                    ${onClick ? `onclick="${onClick}"` : ''}
                    ${loading ? 'aria-busy="true"' : ''}>
                ${iconHtml}
                <span class="btn-text">${text}</span>
            </button>
        `;
    }

    /**
     * Cria um Header padrão (método legado)
     * Mantido para compatibilidade
     */
    static createHeader(user = null) {
        if (typeof HeaderComponent !== 'undefined') {
            return HeaderComponent.create(user);
        }
        
        // Fallback básico
        const userName = user ? user.name : 'Usuário';
        const userInitial = userName.charAt(0).toUpperCase();
        
        return `
            <header class="dashboard-header">
                <div class="header-content">
                    <div class="header-left">
                        <h1 class="header-logo">Alô Central</h1>
                    </div>
                    <div class="header-right">
                        <div class="user-info">
                            <div class="user-avatar" id="userAvatar">${userInitial}</div>
                            <span id="userName">${userName}</span>
                        </div>
                        <button class="logout-btn" onclick="Components.handleLogout()" aria-label="Sair">
                            <span class="btn-icon">🚪</span>
                            <span class="btn-text">Sair</span>
                        </button>
                    </div>
                </div>
            </header>
        `;
    }

    /**
     * Cria menu de navegação (método legado)
     * Mantido para compatibilidade
     */
    static createNavigation(userType, currentPage = '') {
        if (typeof MenuComponent !== 'undefined') {
            return MenuComponent.create(userType, currentPage);
        }
        
        // Fallback básico
        const menuItems = this.getMenuItems(userType);
        return `
            <nav class="nav-menu" id="mainNav">
                <button class="menu-toggle" id="menuToggle" aria-label="Toggle menu">
                    <span></span><span></span><span></span>
                </button>
                <ul class="nav-list" id="navList">
                    ${menuItems.map(item => {
                        const isActive = currentPage === item.href;
                        return `
                            <li class="nav-item">
                                <a href="${item.href}" class="nav-link ${isActive ? 'active' : ''}" id="${item.id}">
                                    <span class="nav-icon">${item.icon}</span>
                                    <span class="nav-label">${item.label}</span>
                                </a>
                            </li>
                        `;
                    }).join('')}
                </ul>
            </nav>
        `;
    }

    /**
     * Retorna itens do menu baseado no tipo de usuário
     */
    static getMenuItems(userType) {
        if (typeof MenuComponent !== 'undefined') {
            return MenuComponent.getMenuItems(userType);
        }
        
        // Fallback
        const menus = {
            solicitante: [
                { href: 'dashboard.html', icon: '🏠', label: 'Início', id: 'nav-home' },
                { href: 'novo-chamado.html', icon: '➕', label: 'Novo Chamado', id: 'nav-novo' },
                { href: 'dashboard.html#chamados', icon: '📋', label: 'Meus Chamados', id: 'nav-chamados' },
                { href: 'perfil.html', icon: '👤', label: 'Meu Perfil', id: 'nav-perfil' }
            ],
            prestador: [
                { href: 'tecnico.html', icon: '🏠', label: 'Início', id: 'nav-home' },
                { href: 'tecnico.html#chamados', icon: '📋', label: 'Meus Chamados', id: 'nav-chamados' },
                { href: 'perfil.html', icon: '👤', label: 'Meu Perfil', id: 'nav-perfil' }
            ],
            admin: [
                { href: 'admin.html', icon: '🏠', label: 'Início', id: 'nav-home' },
                { href: 'admin.html#relatorios', icon: '📊', label: 'Relatórios', id: 'nav-relatorios' },
                { href: 'perfil.html', icon: '👤', label: 'Meu Perfil', id: 'nav-perfil' }
            ]
        };
        
        return menus[userType] || menus.solicitante;
    }

    /**
     * Handler de logout com confirmação
     * 
     * Usa o método do Components/index.js se disponível,
     * senão implementa diretamente
     */
    static handleLogout() {
        // Se Components (de index.js) estiver disponível e tiver handleLogout, usa ele
        if (typeof Components !== 'undefined' && Components.handleLogout && Components !== this) {
            Components.handleLogout();
            return;
        }
        
        // Senão, implementa diretamente
        this.confirmAction(
            'Tem certeza que deseja sair?',
            () => {
                localStorage.removeItem('logado');
                localStorage.removeItem('usuarioLogado');
                if (typeof DataManager !== 'undefined') {
                    DataManager.remove('currentUser');
                }
                if (typeof UI !== 'undefined') {
                    UI.mostrarMensagem('sucesso', 'Logout realizado com sucesso! 👋');
                } else if (typeof Toast !== 'undefined') {
                    Toast.success('Logout realizado com sucesso! 👋');
                }
                setTimeout(() => {
                    window.location.replace('index.html');
                }, 1000);
            },
            'Confirmar Logout'
        );
    }

    /**
     * Confirmação antes de ação destrutiva
     */
    static confirmAction(message, onConfirm, title = 'Confirmar Ação') {
        const modalId = `modal-${Date.now()}`;
        
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.id = modalId;
        
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2 class="modal-title">${title}</h2>
                    <button class="close-btn" onclick="Components.closeModal('${modalId}')" aria-label="Fechar">&times;</button>
                </div>
                <div class="modal-body">
                    <p style="font-size: 1.1rem; margin-bottom: 20px;">${message}</p>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary" onclick="Components.closeModal('${modalId}')">Cancelar</button>
                    <button class="btn btn-danger" id="confirmBtn-${modalId}">Confirmar</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        document.getElementById(`confirmBtn-${modalId}`).addEventListener('click', () => {
            Components.closeModal(modalId);
            if (typeof onConfirm === 'function') {
                onConfirm();
            }
        });
        
        modal.addEventListener('click', (e) => {
            if (e.target.id === modalId) {
                Components.closeModal(modalId);
            }
        });
    }

    /**
     * Fecha modal
     */
    static closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
            setTimeout(() => modal.remove(), 300);
        }
    }

    /**
     * Inicializa menu hamburguer para mobile
     */
    static initMobileMenu() {
        if (typeof MenuComponent !== 'undefined') {
            MenuComponent.initMobileMenu();
            return;
        }
        
        // Fallback básico
        const menuToggle = document.getElementById('menuToggle');
        const navList = document.getElementById('navList');
        
        if (menuToggle && navList) {
            menuToggle.addEventListener('click', () => {
                navList.classList.toggle('active');
                menuToggle.classList.toggle('active');
            });

            navList.querySelectorAll('.nav-link').forEach(link => {
                link.addEventListener('click', () => {
                    navList.classList.remove('active');
                    menuToggle.classList.remove('active');
                });
            });

            document.addEventListener('click', (e) => {
                if (!e.target.closest('.nav-menu')) {
                    navList.classList.remove('active');
                    menuToggle.classList.remove('active');
                }
            });
        }
    }

    /**
     * Cria card de chamado reutilizável
     */
    static createChamadoCard(chamado, userType = 'solicitante') {
        const statusClass = `status-${chamado.status.toLowerCase().replace(' ', '-')}`;
        let actions = '';

        if (userType === 'solicitante') {
            if (chamado.status === 'Para Conclusão') {
                actions = `<button class="btn btn-sm btn-danger" onclick="Components.confirmAction('Tem certeza que deseja cancelar este chamado?', () => chamadosManager.cancelarChamado(${chamado.id}))">Cancelar</button>`;
            }
            if (chamado.status === 'Concluído') {
                actions = `<button class="btn btn-sm btn-success" onclick="chamadosManager.showFeedback(${chamado.id})">Enviar Feedback</button>`;
            }
        } else if (userType === 'prestador') {
            if (chamado.status === 'Recente' || chamado.status === 'Em Aberto') {
                actions = `<button class="btn btn-sm btn-primary" onclick="chamadosManager.aceitarChamado(${chamado.id})">Aceitar Chamado</button>`;
            } else if (chamado.status === 'Em Andamento') {
                actions = `
                    <button class="btn btn-sm btn-secondary" onclick="chamadosManager.registrarObservacao(${chamado.id})">Registrar Observação</button>
                    <button class="btn btn-sm btn-success" onclick="chamadosManager.finalizarChamado(${chamado.id})">Finalizar</button>
                `;
            }
        }

        return `
            <div class="chamado-item" onclick="chamadosManager.verDetalhes(${chamado.id})">
                <div class="chamado-header">
                    <span class="chamado-id">${chamado.protocolo}</span>
                    <span class="chamado-status ${statusClass}">${chamado.status}</span>
                </div>
                <div class="chamado-info">
                    <div class="info-item">
                        <span class="info-label">Solicitante</span>
                        <span class="info-value">${chamado.solicitante}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Tipo</span>
                        <span class="info-value">${chamado.tipo}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Data</span>
                        <span class="info-value">${chamado.data}</span>
                    </div>
                </div>
                <div class="info-item">
                    <span class="info-label">Descrição</span>
                    <span class="info-value">${chamado.descricao}</span>
                </div>
                ${actions ? `<div class="chamado-actions" onclick="event.stopPropagation()">${actions}</div>` : ''}
            </div>
        `;
    }
}

// Exportar para uso global
window.Components = Components;
