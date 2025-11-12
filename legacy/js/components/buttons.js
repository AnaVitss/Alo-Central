/**
 * COMPONENTE: BOTÕES PADRÃO
 * 
 * Este módulo cria botões padronizados para todo o sistema,
 * garantindo consistência visual e de comportamento.
 * 
 * Funcionalidades:
 * - Botões com diferentes tipos (primary, secondary, success, danger)
 * - Estados de loading
 * - Ícones opcionais
 * - Acessibilidade (ARIA labels)
 */

class ButtonComponent {
    /**
     * Cria o HTML de um botão padrão
     * 
     * @param {string} text - Texto exibido no botão
     * @param {string} type - Tipo do botão: 'primary', 'secondary', 'success', 'danger'
     * @param {Function|string} onClick - Função a executar ao clicar ou string com código
     * @param {Object} options - Opções adicionais do botão
     * @param {boolean} options.disabled - Se o botão está desabilitado
     * @param {boolean} options.loading - Se está em estado de loading
     * @param {string} options.icon - Ícone emoji ou texto
     * @param {string} options.className - Classes CSS adicionais
     * @param {string} options.id - ID único do botão
     * @param {string} options.ariaLabel - Label para acessibilidade
     * 
     * @returns {string} - HTML do botão
     */
    static create(text, type = 'primary', onClick = null, options = {}) {
        // Extrai as opções com valores padrão
        const {
            disabled = false,      // Por padrão, botão não está desabilitado
            loading = false,       // Por padrão, não está em loading
            icon = '',             // Por padrão, sem ícone
            className = '',        // Por padrão, sem classes extras
            id = '',              // Por padrão, sem ID
            ariaLabel = text      // Por padrão, usa o texto como label
        } = options;

        // Monta as classes CSS do botão
        // btn = classe base
        // btn-{type} = tipo do botão (primary, secondary, etc)
        // loading = classe para estado de loading
        // className = classes adicionais passadas pelo usuário
        const btnClass = `btn btn-${type} ${loading ? 'loading' : ''} ${className}`.trim();
        
        // Cria o HTML do ícone se fornecido
        const iconHtml = icon ? `<span class="btn-icon">${icon}</span>` : '';
        
        // Converte onClick para string se for função
        // Se for função, converte para string de código
        // Se for string, usa diretamente
        // Se for null, não adiciona onclick
        let onClickAttr = '';
        if (onClick) {
            if (typeof onClick === 'function') {
                // Se for função, cria um ID único e armazena a função
                const funcId = `btnFunc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
                window[funcId] = onClick;
                onClickAttr = `onclick="window['${funcId}'](event)"`;
            } else {
                // Se for string, usa diretamente
                onClickAttr = `onclick="${onClick}"`;
            }
        }
        
        // Monta o atributo ID se fornecido
        const idAttr = id ? `id="${id}"` : '';
        
        // Retorna o HTML completo do botão
        return `
            <button class="${btnClass}" 
                    ${idAttr}
                    ${disabled ? 'disabled' : ''} 
                    ${onClickAttr}
                    ${loading ? 'aria-busy="true"' : ''}
                    aria-label="${ariaLabel}">
                ${iconHtml}
                <span class="btn-text">${text}</span>
            </button>
        `;
    }

    /**
     * Cria um botão "Voltar"
     * 
     * Botão padrão que volta para a página anterior
     * ou para o dashboard do usuário
     * 
     * @param {Function} customAction - Ação customizada (opcional)
     * @returns {string} - HTML do botão voltar
     */
    static createBackButton(customAction = null) {
        // Se não houver ação customizada, usa a função padrão de voltar
        const action = customAction || 'navigationManager.goBack()';
        
        // Cria botão secundário com ícone de seta
        return this.create(
            'Voltar',                    // Texto do botão
            'secondary',                 // Tipo secundário (cinza)
            action,                      // Ação ao clicar
            {
                icon: '←',              // Ícone de seta para esquerda
                className: 'btn-back',   // Classe CSS específica
                ariaLabel: 'Voltar para página anterior'
            }
        );
    }

    /**
     * Cria um botão "Cancelar"
     * 
     * Usado em formulários para cancelar a ação
     * 
     * @param {Function|string} onClick - Ação ao clicar
     * @returns {string} - HTML do botão cancelar
     */
    static createCancelButton(onClick = null) {
        // Se não houver ação, usa a função padrão de voltar
        const action = onClick || 'navigationManager.goBack()';
        
        return this.create(
            'Cancelar',
            'secondary',
            action,
            {
                ariaLabel: 'Cancelar ação e voltar'
            }
        );
    }

    /**
     * Cria um botão "Salvar" ou "Confirmar"
     * 
     * Usado em formulários para salvar dados
     * 
     * @param {Function|string} onClick - Ação ao clicar
     * @param {boolean} loading - Se está em estado de loading
     * @returns {string} - HTML do botão salvar
     */
    static createSaveButton(onClick = null, loading = false) {
        return this.create(
            'Salvar',
            'primary',
            onClick,
            {
                loading: loading,
                icon: '💾',
                ariaLabel: 'Salvar alterações'
            }
        );
    }

    /**
     * Cria um botão "Sair" (Logout)
     * 
     * Botão para fazer logout do sistema
     * 
     * @returns {string} - HTML do botão sair
     */
    static createLogoutButton() {
        return this.create(
            'Sair',
            'secondary',
            'Components.handleLogout()',
            {
                icon: '🚪',
                ariaLabel: 'Sair do sistema'
            }
        );
    }

    /**
     * Adiciona estado de loading a um botão existente
     * 
     * @param {string|HTMLElement} button - Seletor CSS ou elemento do botão
     */
    static setLoading(button) {
        // Se for string, busca o elemento
        const btn = typeof button === 'string' 
            ? document.querySelector(button) 
            : button;
        
        if (btn) {
            // Adiciona classe loading
            btn.classList.add('loading');
            
            // Desabilita o botão
            btn.disabled = true;
            
            // Adiciona atributo aria-busy para acessibilidade
            btn.setAttribute('aria-busy', 'true');
        }
    }

    /**
     * Remove estado de loading de um botão
     * 
     * @param {string|HTMLElement} button - Seletor CSS ou elemento do botão
     */
    static removeLoading(button) {
        // Se for string, busca o elemento
        const btn = typeof button === 'string' 
            ? document.querySelector(button) 
            : button;
        
        if (btn) {
            // Remove classe loading
            btn.classList.remove('loading');
            
            // Habilita o botão
            btn.disabled = false;
            
            // Remove atributo aria-busy
            btn.removeAttribute('aria-busy');
        }
    }
}

// Exporta a classe para uso global
window.ButtonComponent = ButtonComponent;

