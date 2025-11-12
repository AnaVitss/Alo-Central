/**
 * Sistema de Toast/Notificações Otimizado
 * Feedback visual instantâneo e não bloqueante
 */

// Cache de toast container para evitar recriação
let toastContainer = null;

const getToastContainer = () => {
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    toastContainer.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 10000;
      display: flex;
      flex-direction: column;
      gap: 12px;
      pointer-events: none;
    `;
    document.body.appendChild(toastContainer);
  }
  return toastContainer;
};

export const Toast = {
  show(message, type = 'info', duration = 2500) {
    const container = getToastContainer();
    
    // Criar toast
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'assertive');
    
    // Ícone por tipo
    const icons = {
      success: '✓',
      error: '✕',
      warning: '⚠',
      info: 'ℹ'
    };
    
    toast.innerHTML = `
      <span class="toast-icon">${icons[type] || icons.info}</span>
      <span class="toast-message">${message}</span>
    `;
    
    // Estilos otimizados
    toast.style.cssText = `
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 14px 20px;
      border-radius: 8px;
      color: #fff;
      font-weight: 500;
      font-size: 14px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      min-width: 280px;
      max-width: 400px;
      pointer-events: auto;
      cursor: pointer;
      transform: translateX(120%);
      opacity: 0;
      transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), 
                  opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    `;

    // Cores por tipo
    const colors = {
      success: '#10b981',
      error: '#ef4444',
      warning: '#f59e0b',
      info: '#3b82f6'
    };
    toast.style.backgroundColor = colors[type] || colors.info;

    container.appendChild(toast);

    // Animar entrada (usar requestAnimationFrame para suavidade)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        toast.style.transform = 'translateX(0)';
        toast.style.opacity = '1';
      });
    });

    // Fechar ao clicar
    toast.addEventListener('click', () => {
      this.remove(toast);
    });

    // Auto-remover
    const timeoutId = setTimeout(() => {
      this.remove(toast);
    }, duration);

    // Armazenar timeout para cancelar se necessário
    toast._timeoutId = timeoutId;
  },

  remove(toast) {
    if (!toast || !toast.parentNode) return;
    
    // Cancelar timeout se ainda não executou
    if (toast._timeoutId) {
      clearTimeout(toast._timeoutId);
    }
    
    // Animar saída
    toast.style.transform = 'translateX(120%)';
    toast.style.opacity = '0';
    
    // Remover após animação
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 300);
  },

  success(message, duration = 2500) {
    this.show(message, 'success', duration);
  },

  error(message, duration = 3000) {
    this.show(message, 'error', duration);
  },

  warning(message, duration = 2500) {
    this.show(message, 'warning', duration);
  },

  info(message, duration = 2500) {
    this.show(message, 'info', duration);
  }
};

// Estilos CSS para toast (adicionar ao global.css)
const toastStyles = `
.toast-icon {
  font-size: 18px;
  font-weight: bold;
  flex-shrink: 0;
}

.toast-message {
  flex: 1;
  line-height: 1.4;
}
`;

// Injetar estilos se não existirem
if (!document.getElementById('toast-styles')) {
  const style = document.createElement('style');
  style.id = 'toast-styles';
  style.textContent = toastStyles;
  document.head.appendChild(style);
}
