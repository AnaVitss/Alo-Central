/**
 * COMPONENTE: HEADER (CABEÇALHO)
 * 
 * Este módulo é responsável por criar e gerenciar o cabeçalho
 * que aparece no topo de todas as páginas do sistema.
 * 
 * Funcionalidades:
 * - Exibe o logo "Alô Central"
 * - Mostra informações do usuário logado (avatar e nome)
 * - Botão de logout com confirmação
 */

class HeaderComponent {
    /**
     * Cria o HTML do cabeçalho completo
     * 
     * @param {Object} user - Objeto com dados do usuário logado
     * @param {string} user.name - Nome completo do usuário
     * @param {string} user.email - E-mail do usuário (opcional)
     * 
     * @returns {string} - HTML completo do cabeçalho
     */
    static create(user = null) {
        // Obtém o nome do usuário ou usa 'Usuário' como padrão
        const userName = user ? (user.name || 'Usuário') : 'Usuário';
        
        // Pega a primeira letra do nome para o avatar
        // toUpperCase() garante que seja maiúscula
        const userInitial = userName.charAt(0).toUpperCase();
        
        // Retorna o HTML do cabeçalho
        // Template string permite interpolação de variáveis
        return `
            <header class="dashboard-header">
                <div class="header-content">
                    <!-- Lado esquerdo: Logo do sistema -->
                    <div class="header-left">
                        <h1 class="header-logo">Alô Central</h1>
                    </div>
                    
                    <!-- Lado direito: Informações do usuário e botão sair -->
                    <div class="header-right">
                        <!-- Container com avatar e nome do usuário -->
                        <div class="user-info">
                            <!-- Avatar circular com inicial do nome -->
                            <div class="user-avatar" id="userAvatar">${userInitial}</div>
                            <!-- Nome do usuário -->
                            <span id="userName">${userName}</span>
                        </div>
                        
                        <!-- Botão de logout -->
                        <!-- onclick chama a função de logout do Components -->
                        <!-- aria-label ajuda na acessibilidade para leitores de tela -->
                        <button class="logout-btn" 
                                onclick="Components.handleLogout()" 
                                aria-label="Sair do sistema">
                            <span class="btn-icon">🚪</span>
                            <span class="btn-text">Sair</span>
                        </button>
                    </div>
                </div>
            </header>
        `;
    }

    /**
     * Atualiza as informações do usuário no cabeçalho
     * 
     * Útil quando o usuário atualiza seu perfil e queremos
     * refletir as mudanças sem recarregar a página
     * 
     * @param {Object} user - Dados atualizados do usuário
     */
    static updateUserInfo(user) {
        // Busca o elemento do avatar pelo ID
        const avatarElement = document.getElementById('userAvatar');
        
        // Busca o elemento do nome pelo ID
        const nameElement = document.getElementById('userName');
        
        // Se os elementos existirem na página
        if (avatarElement && nameElement && user) {
            // Atualiza a inicial do avatar
            avatarElement.textContent = user.name.charAt(0).toUpperCase();
            
            // Atualiza o nome exibido
            nameElement.textContent = user.name;
        }
    }

    /**
     * Renderiza o cabeçalho na página
     * 
     * Insere o HTML do cabeçalho no início do body
     * ou substitui um cabeçalho existente
     * 
     * @param {Object} user - Dados do usuário
     * @param {string} targetSelector - Seletor CSS onde inserir (opcional)
     */
    static render(user, targetSelector = 'body') {
        // Busca o elemento alvo (geralmente o body)
        const target = document.querySelector(targetSelector);
        
        // Busca se já existe um cabeçalho na página
        const existingHeader = document.querySelector('.dashboard-header');
        
        // Se o alvo existe
        if (target) {
            // Se já existe um cabeçalho, substitui
            if (existingHeader) {
                existingHeader.outerHTML = this.create(user);
            } else {
                // Se não existe, insere no início do alvo
                target.insertAdjacentHTML('afterbegin', this.create(user));
            }
        }
    }
}

// Exporta a classe para uso global
// Permite usar HeaderComponent em outros arquivos
window.HeaderComponent = HeaderComponent;

