/**
 * FUNÇÕES DE UI E ANIMAÇÕES
 * Gerencia feedbacks visuais, animações e interações
 */

class UI {
    /**
     * Mostra mensagem de feedback (wrapper para Toast)
     * @param {string} tipo - 'sucesso', 'erro', 'aviso', 'info'
     * @param {string} texto - Mensagem a exibir
     */
    static mostrarMensagem(tipo, texto) {
        const mensagens = {
            sucesso: () => Toast.success(texto),
            erro: () => Toast.error(texto),
            aviso: () => Toast.warning(texto),
            info: () => Toast.info(texto)
        };

        if (mensagens[tipo]) {
            mensagens[tipo]();
        } else {
            Toast.info(texto);
        }
    }

    /**
     * Adiciona animação de loading em elemento
     * @param {HTMLElement} element - Elemento a animar
     */
    static showLoading(element) {
        if (element) {
            element.classList.add('loading');
            element.disabled = true;
        }
    }

    /**
     * Remove animação de loading
     * @param {HTMLElement} element - Elemento
     */
    static hideLoading(element) {
        if (element) {
            element.classList.remove('loading');
            element.disabled = false;
        }
    }

    /**
     * Adiciona efeito de shake (erro)
     * @param {HTMLElement} element - Elemento a animar
     */
    static shake(element) {
        if (element) {
            element.classList.add('shake');
            setTimeout(() => {
                element.classList.remove('shake');
            }, 500);
        }
    }

    /**
     * Scroll suave para elemento
     * @param {string} selector - Seletor CSS
     * @param {number} offset - Offset em pixels
     */
    static scrollTo(selector, offset = 0) {
        const element = document.querySelector(selector);
        if (element) {
            const elementPosition = element.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - offset;

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    }

    /**
     * Adiciona efeito de fade in
     * @param {HTMLElement} element - Elemento
     */
    static fadeIn(element) {
        if (element) {
            element.style.opacity = '0';
            element.style.display = 'block';
            
            requestAnimationFrame(() => {
                element.style.transition = 'opacity 0.3s ease-in';
                element.style.opacity = '1';
            });
        }
    }

    /**
     * Adiciona efeito de fade out
     * @param {HTMLElement} element - Elemento
     * @param {Function} callback - Callback após animação
     */
    static fadeOut(element, callback) {
        if (element) {
            element.style.transition = 'opacity 0.3s ease-out';
            element.style.opacity = '0';
            
            setTimeout(() => {
                element.style.display = 'none';
                if (callback) callback();
            }, 300);
        }
    }

    /**
     * Valida formulário e mostra erros
     * @param {HTMLFormElement} form - Formulário
     * @param {Object} rules - Regras de validação
     * @returns {boolean} - true se válido
     */
    static validateForm(form, rules) {
        let isValid = true;
        const errors = [];

        Object.keys(rules).forEach(fieldName => {
            const field = form.querySelector(`[name="${fieldName}"]`);
            const rule = rules[fieldName];

            if (!field) return;

            // Limpar erros anteriores
            field.classList.remove('error');
            const errorMsg = field.parentElement.querySelector('.error-message');
            if (errorMsg) errorMsg.remove();

            // Validar campo
            if (rule.required && !field.value.trim()) {
                isValid = false;
                errors.push(`${fieldName} é obrigatório`);
                this.showFieldError(field, `${fieldName} é obrigatório`);
            } else if (rule.minLength && field.value.length < rule.minLength) {
                isValid = false;
                errors.push(`${fieldName} deve ter no mínimo ${rule.minLength} caracteres`);
                this.showFieldError(field, `${fieldName} deve ter no mínimo ${rule.minLength} caracteres`);
            } else if (rule.email && !this.isValidEmail(field.value)) {
                isValid = false;
                errors.push('E-mail inválido');
                this.showFieldError(field, 'E-mail inválido');
            }
        });

        if (!isValid) {
            UI.mostrarMensagem('erro', errors[0] || 'Por favor, corrija os erros no formulário');
        }

        return isValid;
    }

    /**
     * Mostra erro em campo
     * @param {HTMLElement} field - Campo
     * @param {string} message - Mensagem de erro
     */
    static showFieldError(field, message) {
        field.classList.add('error');
        UI.shake(field);

        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        field.parentElement.appendChild(errorDiv);
    }

    /**
     * Valida e-mail
     * @param {string} email - E-mail
     * @returns {boolean}
     */
    static isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    /**
     * Formata data para exibição
     * @param {Date|string} date - Data
     * @returns {string} - Data formatada
     */
    static formatDate(date) {
        if (!date) return '';
        
        const d = new Date(date);
        return d.toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    /**
     * Formata moeda
     * @param {number|string} value - Valor
     * @returns {string} - Valor formatado
     */
    static formatCurrency(value) {
        if (!value) return 'R$ 0,00';
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value);
    }

    /**
     * Debounce para funções
     * @param {Function} func - Função
     * @param {number} wait - Tempo de espera em ms
     * @returns {Function}
     */
    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}

// Exportar para uso global
window.UI = UI;

