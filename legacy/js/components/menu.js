/**
 * COMPONENTE: MENU DE NAVEGAÇÃO
 * 
 * Este módulo cria o menu de navegação lateral/superior
 * que permite navegar entre as páginas do sistema.
 * 
 * Funcionalidades:
 * - Menu adaptativo (horizontal no desktop, lateral no mobile)
 * - Ícones visuais para cada item
 * - Destaque da página atual
 * - Menu hamburguer para mobile
 */

class MenuComponent {
    /**
     * Define os itens do menu baseado no tipo de usuário
     * 
     * Cada tipo de usuário (solicitante, prestador, admin)
     * tem acesso a diferentes páginas do sistema
     * 
     * @param {string} userType - Tipo de usuário: 'solicitante', 'prestador' ou 'admin'
     * @returns {Array} - Array de objetos com os itens do menu
     */
    static getMenuItems(userType) {
        // Objeto que mapeia cada tipo de usuário para seus itens de menu
        const menus = {
            // Menu para solicitantes (clientes)
            solicitante: [
                { href: 'dashboard.html', icon: '🏠', label: 'Início', id: 'nav-home' },
                { href: 'novo-chamado.html', icon: '➕', label: 'Novo Chamado', id: 'nav-novo' },
                { href: 'dashboard.html#chamados', icon: '📋', label: 'Meus Chamados', id: 'nav-chamados' },
                { href: 'perfil.html', icon: '👤', label: 'Meu Perfil', id: 'nav-perfil' }
            ],
            
            // Menu para prestadores (técnicos)
            prestador: [
                { href: 'tecnico.html', icon: '🏠', label: 'Início', id: 'nav-home' },
                { href: 'tecnico.html#chamados', icon: '📋', label: 'Meus Chamados', id: 'nav-chamados' },
                { href: 'perfil.html', icon: '👤', label: 'Meu Perfil', id: 'nav-perfil' }
            ],
            
            // Menu para administradores
            admin: [
                { href: 'admin.html', icon: '🏠', label: 'Início', id: 'nav-home' },
                { href: 'admin.html#relatorios', icon: '📊', label: 'Relatórios', id: 'nav-relatorios' },
                { href: 'perfil.html', icon: '👤', label: 'Meu Perfil', id: 'nav-perfil' }
            ]
        };
        
        // Retorna o menu correspondente ao tipo de usuário
        // Se o tipo não existir, retorna o menu padrão (solicitante)
        return menus[userType] || menus.solicitante;
    }

    /**
     * Cria o HTML do botão hamburguer para mobile
     * 
     * O botão hamburguer aparece apenas em telas pequenas
     * e permite abrir/fechar o menu lateral
     * 
     * @returns {string} - HTML do botão hamburguer
     */
    static createHamburgerButton() {
        return `
            <button class="menu-toggle" 
                    id="menuToggle" 
                    aria-label="Abrir/Fechar menu de navegação"
                    aria-expanded="false">
                <!-- Três linhas que formam o ícone hamburguer -->
                <span></span>
                <span></span>
                <span></span>
            </button>
        `;
    }

    /**
     * Cria o HTML de um item do menu
     * 
     * @param {Object} item - Objeto com dados do item
     * @param {string} item.href - URL da página
     * @param {string} item.icon - Ícone emoji
     * @param {string} item.label - Texto do item
     * @param {string} item.id - ID único do item
     * @param {boolean} isActive - Se este item está ativo (página atual)
     * @returns {string} - HTML do item do menu
     */
    static createMenuItem(item, isActive = false) {
        // Classe 'active' é adicionada se for a página atual
        const activeClass = isActive ? 'active' : '';
        
        return `
            <li class="nav-item">
                <a href="${item.href}" 
                   class="nav-link ${activeClass}" 
                   id="${item.id}"
                   aria-label="${item.label}">
                    <!-- Ícone do item -->
                    <span class="nav-icon">${item.icon}</span>
                    <!-- Texto do item -->
                    <span class="nav-label">${item.label}</span>
                </a>
            </li>
        `;
    }

    /**
     * Cria o HTML completo do menu de navegação
     * 
     * @param {string} userType - Tipo de usuário
     * @param {string} currentPage - Nome do arquivo da página atual (ex: 'dashboard.html')
     * @returns {string} - HTML completo do menu
     */
    static create(userType, currentPage = '') {
        // Obtém os itens do menu para este tipo de usuário
        const menuItems = this.getMenuItems(userType);
        
        // Cria o HTML do botão hamburguer
        const hamburgerButton = this.createHamburgerButton();
        
        // Cria o HTML de cada item do menu
        // map() percorre cada item e cria o HTML
        const menuItemsHTML = menuItems.map(item => {
            // Verifica se este item é a página atual
            // Compara o href com o currentPage
            const isActive = currentPage === item.href || 
                           (item.href.includes('#') && currentPage.includes(item.href.split('#')[0]));
            
            // Cria o HTML do item
            return this.createMenuItem(item, isActive);
        }).join(''); // join('') junta todos os itens em uma string
        
        // Retorna o HTML completo do menu
        return `
            <nav class="nav-menu" id="mainNav" role="navigation" aria-label="Menu principal">
                <!-- Botão hamburguer (visível apenas no mobile) -->
                ${hamburgerButton}
                
                <!-- Lista de itens do menu -->
                <ul class="nav-list" id="navList">
                    ${menuItemsHTML}
                </ul>
            </nav>
        `;
    }

    /**
     * Renderiza o menu na página
     * 
     * @param {string} userType - Tipo de usuário
     * @param {string} currentPage - Página atual
     * @param {string} targetSelector - Onde inserir o menu (padrão: 'body')
     */
    static render(userType, currentPage = '', targetSelector = 'body') {
        // Busca o elemento alvo
        const target = document.querySelector(targetSelector);
        
        // Busca se já existe um menu na página
        const existingMenu = document.querySelector('.nav-menu');
        
        // Se o alvo existe
        if (target) {
            // Se já existe um menu, substitui
            if (existingMenu) {
                existingMenu.outerHTML = this.create(userType, currentPage);
            } else {
                // Se não existe, insere após o header
                const header = document.querySelector('.dashboard-header');
                if (header) {
                    // Insere após o header
                    header.insertAdjacentHTML('afterend', this.create(userType, currentPage));
                } else {
                    // Se não tem header, insere no início do body
                    target.insertAdjacentHTML('afterbegin', this.create(userType, currentPage));
                }
            }
            
            // Inicializa o menu mobile após renderizar
            this.initMobileMenu();
        }
    }

    /**
     * Inicializa o comportamento do menu mobile (hamburguer)
     * 
     * Adiciona os event listeners para abrir/fechar o menu
     * quando o botão hamburguer é clicado
     */
    static initMobileMenu() {
        // Busca o botão hamburguer pelo ID
        const menuToggle = document.getElementById('menuToggle');
        
        // Busca a lista de itens do menu pelo ID
        const navList = document.getElementById('navList');
        
        // Se ambos existirem
        if (menuToggle && navList) {
            // Adiciona evento de clique no botão hamburguer
            menuToggle.addEventListener('click', () => {
                // Alterna a classe 'active' na lista (abre/fecha)
                navList.classList.toggle('active');
                
                // Alterna a classe 'active' no botão (anima o ícone)
                menuToggle.classList.toggle('active');
                
                // Atualiza o atributo aria-expanded para acessibilidade
                const isExpanded = navList.classList.contains('active');
                menuToggle.setAttribute('aria-expanded', isExpanded);
            });

            // Fecha o menu quando um link é clicado (mobile)
            navList.querySelectorAll('.nav-link').forEach(link => {
                link.addEventListener('click', () => {
                    navList.classList.remove('active');
                    menuToggle.classList.remove('active');
                    menuToggle.setAttribute('aria-expanded', 'false');
                });
            });

            // Fecha o menu quando clica fora dele (mobile)
            document.addEventListener('click', (e) => {
                // Verifica se o clique foi fora do menu
                if (!e.target.closest('.nav-menu')) {
                    navList.classList.remove('active');
                    menuToggle.classList.remove('active');
                    menuToggle.setAttribute('aria-expanded', 'false');
                }
            });
        }
    }
}

// Exporta a classe para uso global
window.MenuComponent = MenuComponent;

