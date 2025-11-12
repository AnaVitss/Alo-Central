/**
 * UTILITÁRIOS GLOBAIS
 * Funções auxiliares para todo o sistema
 */

// Sistema de Toast (Notificações)
class Toast {
    static show(message, type = 'info', duration = 3000) {
        const container = this.getContainer();
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icons = {
            success: '✓',
            error: '✕',
            warning: '⚠',
            info: 'ℹ'
        };
        
        toast.innerHTML = `
            <span class="toast-icon">${icons[type] || icons.info}</span>
            <span class="toast-message">${message}</span>
            <button class="toast-close" onclick="this.parentElement.remove()">&times;</button>
        `;
        
        container.appendChild(toast);
        
        // Auto remover após duração
        setTimeout(() => {
            toast.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }
    
    static getContainer() {
        let container = document.getElementById('toastContainer');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toastContainer';
            container.className = 'toast-container';
            document.body.appendChild(container);
        }
        return container;
    }
    
    static success(message) {
        this.show(message, 'success');
    }
    
    static error(message) {
        this.show(message, 'error');
    }
    
    static warning(message) {
        this.show(message, 'warning');
    }
    
    static info(message) {
        this.show(message, 'info');
    }
}

// Validação de formulários
class Validator {
    static validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }
    
    static validateCPF(cpf) {
        cpf = cpf.replace(/[^\d]/g, '');
        return cpf.length === 11;
    }
    
    static validatePhone(phone) {
        const cleaned = phone.replace(/[\s\(\)\-]/g, '');
        return cleaned.length >= 10;
    }
    
    static validateField(field, rules = {}) {
        const value = field.value.trim();
        const errors = [];
        
        if (rules.required && !value) {
            errors.push('Este campo é obrigatório');
        }
        
        if (rules.email && value && !this.validateEmail(value)) {
            errors.push('E-mail inválido');
        }
        
        if (rules.cpf && value && !this.validateCPF(value)) {
            errors.push('CPF inválido');
        }
        
        if (rules.minLength && value.length < rules.minLength) {
            errors.push(`Mínimo de ${rules.minLength} caracteres`);
        }
        
        return {
            isValid: errors.length === 0,
            errors
        };
    }
    
    static showFieldError(field, message) {
        field.classList.add('error');
        let errorDiv = field.parentElement.querySelector('.error-message');
        if (!errorDiv) {
            errorDiv = document.createElement('div');
            errorDiv.className = 'error-message';
            field.parentElement.appendChild(errorDiv);
        }
        errorDiv.textContent = message;
        errorDiv.classList.add('show');
    }
    
    static clearFieldError(field) {
        field.classList.remove('error');
        const errorDiv = field.parentElement.querySelector('.error-message');
        if (errorDiv) {
            errorDiv.classList.remove('show');
        }
    }
    
    static validateForm(form, rules) {
        let isValid = true;
        const fields = form.querySelectorAll('input, select, textarea');
        
        fields.forEach(field => {
            this.clearFieldError(field);
            const fieldRules = rules[field.name] || rules[field.id] || {};
            const validation = this.validateField(field, fieldRules);
            
            if (!validation.isValid) {
                isValid = false;
                this.showFieldError(field, validation.errors[0]);
            }
        });
        
        return isValid;
    }
}

// Gerenciamento de dados (localStorage)
class DataManager {
    static get(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            console.error('Erro ao ler dados:', e);
            return null;
        }
    }
    
    static set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (e) {
            console.error('Erro ao salvar dados:', e);
            return false;
        }
    }
    
    static remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (e) {
            console.error('Erro ao remover dados:', e);
            return false;
        }
    }
    
    static clear() {
        try {
            localStorage.clear();
            return true;
        } catch (e) {
            console.error('Erro ao limpar dados:', e);
            return false;
        }
    }
}

// Formatação de dados
class Formatter {
    static formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleString('pt-BR');
    }
    
    static formatCurrency(value) {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value);
    }
    
    static formatCPF(cpf) {
        return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
    }
    
    static formatPhone(phone) {
        return phone.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    }
}

// Exportar para uso global
window.Toast = Toast;
window.Validator = Validator;
window.DataManager = DataManager;
window.Formatter = Formatter;

