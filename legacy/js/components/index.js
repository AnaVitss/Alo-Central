/**
 * COMPONENTE PRINCIPAL: INDEX
 * 
 * Este arquivo centraliza todos os componentes e fornece
 * uma interface unificada para uso em todo o sistema.
 * 
 * Funcionalidades:
 * - Exporta todas as classes de componentes
 * - Fornece funções de conveniência
 * - Inicializa componentes automaticamente
 */

// Importa todos os componentes
// (Em um ambiente real com módulos ES6, usaria import/export)

/**
 * CLASSE PRINCIPAL: Components
 * 
 * Classe que agrupa todos os componentes e fornece
 * métodos de alto nível para renderização
 */
class Components {
    /**
     * Renderiza o cabeçalho na página
     * 
     * @param {Object} user - Dados do usuário logado
     */
    static renderHeader(user) {
        HeaderComponent.render(user);
    }

    /**
     * Renderiza o menu de navegação na página
     * 
     * @param {string} userType - Tipo de usuário
     * @param {string} currentPage - Página atual
     */
    static renderMenu(userType, currentPage = '') {
        MenuComponent.render(userType, currentPage);
    }

    /**
     * Renderiza cabeçalho e menu juntos
     * 
     * Método de conveniência para renderizar ambos de uma vez
     * 
     * @param {Object} user - Dados do usuário
     * @param {string} currentPage - Página atual
     */
    static renderLayout(user, currentPage = '') {
        // Renderiza o cabeçalho primeiro
        this.renderHeader(user);
        
        // Depois renderiza o menu
        // user.type é o tipo de usuário (solicitante, prestador, admin)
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
    static createButton(text, type, onClick, options) {
        return ButtonComponent.create(text, type, onClick, options);
    }

    /**
     * Confirmação antes de ação destrutiva
     * 
     * Exibe um modal pedindo confirmação antes de executar
     * uma ação que não pode ser desfeita
     * 
     * @param {string} message - Mensagem de confirmação
     * @param {Function} onConfirm - Função a executar se confirmar
     * @param {string} title - Título do modal
     */
    static confirmAction(message, onConfirm, title = 'Confirmar Ação') {
        // Cria um ID único para o modal
        const modalId = `modal-${Date.now()}`;
        
        // Cria o elemento do modal
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.id = modalId;
        
        // Define o HTML do modal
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
        
        // Adiciona o modal ao body
        document.body.appendChild(modal);
        
        // Adiciona evento de confirmação ao botão
        document.getElementById(`confirmBtn-${modalId}`).addEventListener('click', () => {
            Components.closeModal(modalId);
            if (typeof onConfirm === 'function') {
                onConfirm();
            }
        });
        
        // Fecha o modal ao clicar fora dele
        modal.addEventListener('click', (e) => {
            if (e.target.id === modalId) {
                Components.closeModal(modalId);
            }
        });
    }

    /**
     * Fecha um modal
     * 
     * @param {string} modalId - ID do modal a fechar
     */
    static closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
            setTimeout(() => modal.remove(), 300);
        }
    }

    /**
     * Handler de logout com confirmação
     * 
     * Exibe um modal de confirmação antes de fazer logout
     */
    static handleLogout() {
        // Usa o método confirmAction desta classe
        this.confirmAction(
            'Tem certeza que deseja sair?',
            () => {
                // Remove dados da sessão do localStorage
                localStorage.removeItem('logado');
                localStorage.removeItem('usuarioLogado');
                
                // Remove dados do DataManager
                if (typeof DataManager !== 'undefined') {
                    DataManager.remove('currentUser');
                }
                
                // Mostra mensagem de sucesso
                if (typeof UI !== 'undefined') {
                    UI.mostrarMensagem('sucesso', 'Logout realizado com sucesso! 👋');
                } else if (typeof Toast !== 'undefined') {
                    Toast.success('Logout realizado com sucesso! 👋');
                }
                
                // Redireciona para a página de login após 1 segundo
                setTimeout(() => {
                    window.location.replace('index.html');
                }, 1000);
            },
            'Confirmar Logout'
        );
    }

    /**
     * Inicializa todos os componentes na página
     * 
     * Método chamado automaticamente quando a página carrega
     * para renderizar cabeçalho e menu
     */
    static init() {
        // Aguarda o DOM estar completamente carregado
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.autoRender();
            });
        } else {
            // Se já está carregado, executa imediatamente
            this.autoRender();
        }
    }

    /**
     * Renderiza automaticamente os componentes baseado no usuário logado
     * 
     * Busca os dados do usuário no localStorage e renderiza
     * cabeçalho e menu automaticamente
     */
    static autoRender() {
        try {
            // Busca dados do usuário no localStorage
            const usuarioLogado = localStorage.getItem('usuarioLogado');
            
            if (usuarioLogado) {
                // Parse do JSON do usuário
                const user = JSON.parse(usuarioLogado);
                
                // Obtém o nome da página atual
                const currentPage = window.location.pathname.split('/').pop() || 'dashboard.html';
                
                // Renderiza cabeçalho e menu
                this.renderLayout(user, currentPage);
            }
        } catch (e) {
            // Se houver erro ao carregar usuário, apenas loga no console
            console.error('Erro ao inicializar componentes:', e);
        }
    }
}

// Exporta a classe principal
// Sobrescreve qualquer Components anterior para garantir que este seja usado
window.Components = Components;

// Inicializa automaticamente quando o script é carregado
// Descomente a linha abaixo para renderização automática:
// Components.init();

