/**
 * SISTEMA DE TRANSIÇÕES ENTRE PÁGINAS
 * 
 * Gerencia transições suaves ao navegar entre páginas,
 * criando uma experiência fluida e profissional.
 */

class PageTransitions {
    /**
     * Inicializa o sistema de transições
     */
    static init() {
        // Intercepta todos os links internos
        this.interceptLinks();
        
        // Intercepta navegação programática
        this.interceptNavigation();
        
        // Adiciona animação de entrada na página atual
        this.animatePageIn();
    }

    /**
     * Intercepta cliques em links para adicionar transição
     */
    static interceptLinks() {
        document.addEventListener('click', (e) => {
            const link = e.target.closest('a');
            
            // Se não for um link ou for link externo, ignora
            if (!link || link.target === '_blank' || link.href.startsWith('mailto:') || link.href.startsWith('tel:')) {
                return;
            }
            
            // Se for link interno
            const href = link.getAttribute('href');
            if (href && !href.startsWith('http') && !href.startsWith('#')) {
                e.preventDefault();
                this.navigateTo(href);
            }
        });
    }

    /**
     * Intercepta navegação programática (window.location)
     */
    static interceptNavigation() {
        // Salva referências originais
        const originalReplace = window.location.replace;
        const originalHref = Object.getOwnPropertyDescriptor(window.location, 'href');
        
        // Intercepta window.location.replace
        window.location.replace = function(url) {
            if (PageTransitions.shouldAnimate(url)) {
                PageTransitions.navigateTo(url, true);
            } else {
                originalReplace.call(window.location, url);
            }
        };
        
        // Intercepta window.location.href
        Object.defineProperty(window.location, 'href', {
            set: function(url) {
                if (PageTransitions.shouldAnimate(url)) {
                    PageTransitions.navigateTo(url);
                } else {
                    originalHref.set.call(window.location, url);
                }
            },
            get: originalHref.get
        });
    }

    /**
     * Verifica se deve animar a transição
     * @param {string} url - URL de destino
     * @returns {boolean}
     */
    static shouldAnimate(url) {
        // Não anima se for URL externa ou hash
        if (!url || url.startsWith('http') || url.startsWith('#') || url.startsWith('mailto:') || url.startsWith('tel:')) {
            return false;
        }
        
        // Não anima se for a mesma página
        const currentPage = window.location.pathname.split('/').pop();
        const targetPage = url.split('/').pop();
        if (currentPage === targetPage) {
            return false;
        }
        
        return true;
    }

    /**
     * Navega para uma URL com animação
     * @param {string} url - URL de destino
     * @param {boolean} replace - Se deve usar replace ao invés de href
     */
    static navigateTo(url, replace = false) {
        // Adiciona classe de saída ao body
        document.body.classList.add('page-exiting');
        
        // Aguarda animação de saída
        setTimeout(() => {
            if (replace) {
                window.location.replace(url);
            } else {
                window.location.href = url;
            }
        }, 300); // Duração da animação de saída
    }

    /**
     * Anima a entrada da página atual
     */
    static animatePageIn() {
        // Remove classe de saída se existir
        document.body.classList.remove('page-exiting');
        
        // Adiciona animação de entrada
        document.body.style.opacity = '0';
        
        // Usa requestAnimationFrame para garantir que o navegador processe
        requestAnimationFrame(() => {
            document.body.style.transition = 'opacity 0.4s ease-out';
            document.body.style.opacity = '1';
        });
    }

    /**
     * Transição suave para voltar
     */
    static goBack() {
        this.navigateTo(document.referrer || 'index.html');
    }
}

// Inicializa quando o DOM estiver pronto
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        PageTransitions.init();
    });
} else {
    PageTransitions.init();
}

// Exporta para uso global
window.PageTransitions = PageTransitions;

