/**
 * Chatbot Client Branding - Affichage du logo côté client
 * Basé sur l'implémentation réussie des mémoires précédentes
 */

class ChatbotBrandingDisplay {
    constructor() {
        this.config = null;
        this.initialized = false;
        this.init();
    }

    init() {
        // Tentatives multiples d'initialisation
        this.attemptInitialization();
        
        // Observer pour les changements dynamiques
        this.setupMutationObserver();
        
        // Fallback avec timeouts
        setTimeout(() => this.attemptInitialization(), 500);
        setTimeout(() => this.attemptInitialization(), 1000);
        setTimeout(() => this.attemptInitialization(), 2000);
    }

    attemptInitialization() {
        if (this.initialized) return;

        // Vérifier si les variables de branding sont disponibles
        if (typeof window.hotelChatbotBranding !== 'undefined') {
            this.config = window.hotelChatbotBranding;
            console.log('🏷️ Branding config loaded:', this.config);
            this.displayLogo();
            this.initialized = true;
        } else {
            // Fallback depuis les variables CSS
            this.loadFromCSS();
        }
    }

    loadFromCSS() {
        try {
            const rootStyles = getComputedStyle(document.documentElement);
            const title = rootStyles.getPropertyValue('--chatbot-title').replace(/['"]/g, '').trim();
            const logoUrl = rootStyles.getPropertyValue('--chatbot-logo-url').replace(/['"]/g, '').trim();
            const logoPosition = rootStyles.getPropertyValue('--chatbot-logo-position').trim();
            const hasLogo = rootStyles.getPropertyValue('--chatbot-has-logo').trim() === '1';

            if (title || logoUrl) {
                this.config = {
                    title: title || 'Assistant Hôtel',
                    logoUrl: logoUrl,
                    logoPosition: logoPosition || 'left',
                    hasLogo: hasLogo
                };
                console.log('🏷️ Branding loaded from CSS:', this.config);
                this.displayLogo();
                this.initialized = true;
            }
        } catch (error) {
            console.warn('⚠️ Could not load branding from CSS:', error);
        }
    }

    setupMutationObserver() {
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'childList') {
                    mutation.addedNodes.forEach((node) => {
                        if (node.nodeType === 1) { // Element node
                            // Vérifier si c'est un header de chatbot
                            if (node.classList && (
                                node.classList.contains('chatbot-header') ||
                                node.classList.contains('chat-header') ||
                                node.querySelector('.chatbot-header, .chat-header')
                            )) {
                                setTimeout(() => this.displayLogo(), 100);
                            }
                        }
                    });
                }
            });
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    displayLogo() {
        if (!this.config) return;

        // Sélecteurs multiples pour trouver le header du chatbot
        const headerSelectors = [
            '.chatbot-header',
            '.chat-header',
            '.hotel-chatbot-header',
            '.chatbot-title',
            '.chat-title',
            '[class*="header"]'
        ];

        let headerElement = null;
        for (const selector of headerSelectors) {
            headerElement = document.querySelector(selector);
            if (headerElement) break;
        }

        if (!headerElement) {
            console.log('🔍 Header element not found, will retry...');
            return;
        }

        console.log('🎯 Found header element:', headerElement);
        this.updateHeaderBranding(headerElement);
    }

    updateHeaderBranding(headerElement) {
        // Chercher ou créer le container de branding
        let brandingContainer = headerElement.querySelector('.hotel-branding');
        
        if (!brandingContainer) {
            brandingContainer = document.createElement('div');
            brandingContainer.className = 'hotel-branding';
            
            // Remplacer le contenu existant ou l'ajouter
            const existingTitle = headerElement.querySelector('.chatbot-name, .chat-name, h3, h2, h1, span');
            if (existingTitle) {
                existingTitle.parentNode.replaceChild(brandingContainer, existingTitle);
            } else {
                headerElement.appendChild(brandingContainer);
            }
        }

        // Construire le contenu du branding
        this.buildBrandingContent(brandingContainer);
    }

    buildBrandingContent(container) {
        // Nettoyer le contenu existant
        container.innerHTML = '';
        
        // Appliquer les styles de base
        container.style.display = 'flex';
        container.style.alignItems = 'center';
        container.style.gap = '8px';

        // Créer les éléments selon la position
        const elements = [];

        // Élément logo
        if (this.config.hasLogo && this.config.logoUrl) {
            const logoElement = this.createLogoElement();
            elements.push(logoElement);
        }

        // Élément titre
        const titleElement = this.createTitleElement();
        elements.push(titleElement);

        // Organiser selon la position
        if (this.config.logoPosition === 'right') {
            elements.reverse();
        }

        // Ajouter les éléments au container
        elements.forEach(element => container.appendChild(element));

        console.log('✅ Branding displayed successfully');
    }

    createLogoElement() {
        const logoElement = document.createElement('img');
        logoElement.src = this.config.logoUrl;
        logoElement.alt = 'Logo';
        logoElement.className = 'hotel-chatbot-logo';
        
        // Styles du logo
        logoElement.style.borderRadius = '4px';
        logoElement.style.objectFit = 'contain';
        logoElement.style.flexShrink = '0';
        
        // Taille selon la configuration
        const sizeMap = {
            'small': '20px',
            'medium': '30px',
            'large': '40px'
        };
        const size = sizeMap[this.config.logoSize] || '30px';
        logoElement.style.width = size;
        logoElement.style.height = size;

        // Gestion d'erreur de chargement
        logoElement.onerror = () => {
            console.warn('⚠️ Logo failed to load:', this.config.logoUrl);
            logoElement.style.display = 'none';
        };

        return logoElement;
    }

    createTitleElement() {
        const titleElement = document.createElement('span');
        titleElement.textContent = this.config.title || 'Assistant Hôtel';
        titleElement.className = 'chatbot-title-text';
        
        // Styles du titre
        titleElement.style.fontWeight = '600';
        titleElement.style.fontSize = '16px';
        titleElement.style.color = 'inherit';
        
        return titleElement;
    }

    // Fonction utilitaire pour forcer l'affichage
    forceDisplay() {
        console.log('🔄 Force display branding...');
        this.initialized = false;
        this.attemptInitialization();
    }

    // Fonction de test
    testDisplay() {
        console.log('🧪 Testing branding display...');
        this.config = {
            title: 'Test Hotel Assistant',
            logoUrl: 'https://via.placeholder.com/30x30/3b82f6/ffffff?text=H',
            logoPosition: 'left',
            logoSize: 'medium',
            hasLogo: true
        };
        this.displayLogo();
    }
}

// Fonction d'affichage immédiat pour le template
function displayLogoImmediately() {
    if (typeof window.hotelChatbotBranding !== 'undefined') {
        const branding = window.hotelChatbotBranding;
        console.log('🚀 Immediate branding display:', branding);
        
        // Chercher le header immédiatement
        const header = document.querySelector('.chatbot-header, .chat-header');
        if (header && branding.hasLogo && branding.logoUrl) {
            // Créer et insérer le logo immédiatement
            const brandingContainer = document.createElement('div');
            brandingContainer.className = 'hotel-branding';
            brandingContainer.style.display = 'flex';
            brandingContainer.style.alignItems = 'center';
            brandingContainer.style.gap = '8px';

            if (branding.logoPosition === 'left') {
                brandingContainer.innerHTML = `
                    <img src="${branding.logoUrl}" alt="Logo" class="hotel-chatbot-logo" 
                         style="width: 30px; height: 30px; border-radius: 4px; object-fit: contain;">
                    <span class="chatbot-title-text" style="font-weight: 600; font-size: 16px;">${branding.title}</span>
                `;
            } else {
                brandingContainer.innerHTML = `
                    <span class="chatbot-title-text" style="font-weight: 600; font-size: 16px;">${branding.title}</span>
                    <img src="${branding.logoUrl}" alt="Logo" class="hotel-chatbot-logo" 
                         style="width: 30px; height: 30px; border-radius: 4px; object-fit: contain;">
                `;
            }

            // Remplacer le contenu du header
            const existingTitle = header.querySelector('h3, h2, h1, span');
            if (existingTitle) {
                existingTitle.parentNode.replaceChild(brandingContainer, existingTitle);
            } else {
                header.appendChild(brandingContainer);
            }
        }
    }
}

// Initialisation automatique
document.addEventListener('DOMContentLoaded', function() {
    console.log('🏷️ Initializing ChatbotBrandingDisplay...');
    window.chatbotBrandingDisplay = new ChatbotBrandingDisplay();
});

// Initialisation immédiate si le DOM est déjà prêt
if (document.readyState !== 'loading') {
    console.log('🏷️ DOM ready, initializing ChatbotBrandingDisplay immediately...');
    window.chatbotBrandingDisplay = new ChatbotBrandingDisplay();
}

// Export pour utilisation externe
window.ChatbotBrandingDisplay = ChatbotBrandingDisplay;
window.displayLogoImmediately = displayLogoImmediately;
