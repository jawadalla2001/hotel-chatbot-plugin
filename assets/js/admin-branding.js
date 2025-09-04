/**
 * Admin Branding - Gestion du logo et aperçu en temps réel
 * Basé sur l'implémentation réussie des mémoires précédentes
 */

class HotelChatbotBranding {
    constructor() {
        this.init();
    }

    init() {
        // Attendre que le DOM soit prêt
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.initializeElements());
        } else {
            this.initializeElements();
        }
    }

    initializeElements() {
        // Éléments du DOM
        this.nameInput = document.getElementById('hotel_chatbot_name') || document.querySelector('input[name="hotel_chatbot_name"]');
        this.logoUrlInput = document.getElementById('logo-url-input');
        this.logoPositionSelect = document.getElementById('logo-position-select');
        this.logoSizeSelect = document.getElementById('logo-size-select');
        this.uploadLogoBtn = document.getElementById('upload-logo-btn');
        this.removeLogoBtn = document.getElementById('remove-logo-btn');
        this.logoPreviewImg = document.getElementById('logo-preview-img');
        this.defaultLogoPlaceholder = document.getElementById('default-logo-placeholder');
        this.brandingPreview = document.getElementById('branding-preview');
        this.namePreview = document.getElementById('chatbot-name-preview');
        // Éléments de l'aperçu couleurs (nouvelle prévisualisation)
        this.previewTitleEl = document.getElementById('preview-title');
        this.previewLogoEl = document.getElementById('preview-logo');

        console.log('🎨 HotelChatbotBranding: Éléments initialisés', {
            nameInput: !!this.nameInput,
            logoUrlInput: !!this.logoUrlInput,
            brandingPreview: !!this.brandingPreview
        });

        this.bindEvents();
        this.updatePreview();
    }

    bindEvents() {
        // Mise à jour du nom en temps réel
        if (this.nameInput) {
            this.nameInput.addEventListener('input', () => this.updatePreview());
        }

        // Mise à jour de l'URL du logo
        if (this.logoUrlInput) {
            this.logoUrlInput.addEventListener('input', () => {
                this.updateLogoPreview();
                this.updatePreview();
            });
        }

        // Changement de position du logo
        if (this.logoPositionSelect) {
            this.logoPositionSelect.addEventListener('change', () => this.updatePreview());
        }

        // Changement de taille du logo
        if (this.logoSizeSelect) {
            this.logoSizeSelect.addEventListener('change', () => this.updatePreview());
        }

        // Bouton de téléchargement
        if (this.uploadLogoBtn) {
            this.uploadLogoBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.openMediaUploader();
            });
        }

        // Bouton de suppression
        if (this.removeLogoBtn) {
            this.removeLogoBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.removeLogo();
            });
        }
    }

    updateLogoPreview() {
        const logoUrl = this.logoUrlInput ? this.logoUrlInput.value.trim() : '';
        
        if (logoUrl && this.isValidImageUrl(logoUrl)) {
            // Afficher l'image
            if (this.logoPreviewImg) {
                this.logoPreviewImg.src = logoUrl;
                this.logoPreviewImg.style.display = 'block';
            }
            if (this.defaultLogoPlaceholder) {
                this.defaultLogoPlaceholder.style.display = 'none';
            }
            
            // Afficher le bouton de suppression
            if (this.removeLogoBtn) {
                this.removeLogoBtn.style.display = 'inline-block';
            }
        } else {
            // Masquer l'image et afficher le placeholder
            if (this.logoPreviewImg) {
                this.logoPreviewImg.style.display = 'none';
            }
            if (this.defaultLogoPlaceholder) {
                this.defaultLogoPlaceholder.style.display = 'flex';
            }
            
            // Masquer le bouton de suppression
            if (this.removeLogoBtn) {
                this.removeLogoBtn.style.display = 'none';
            }
        }
    }

    updatePreview() {
        if (!this.brandingPreview || !this.namePreview) return;

        const chatbotName = this.nameInput ? this.nameInput.value.trim() : 'Assistant Hôtel';
        const logoUrl = this.logoUrlInput ? this.logoUrlInput.value.trim() : '';
        const logoPosition = this.logoPositionSelect ? this.logoPositionSelect.value : 'left';
        const logoSize = this.logoSizeSelect ? this.logoSizeSelect.value : 'medium';

        // Mettre à jour le nom
        this.namePreview.textContent = chatbotName || 'Assistant Hôtel';

        // Gérer l'affichage du logo dans l'aperçu
        this.updateBrandingPreview(chatbotName, logoUrl, logoPosition, logoSize);

        // Mettre à jour l'en-tête de la prévisualisation couleur
        if (this.previewTitleEl) {
            this.previewTitleEl.textContent = chatbotName || 'Assistant Hôtel';
        }
        if (this.previewLogoEl) {
            if (logoUrl && this.isValidImageUrl(logoUrl)) {
                this.previewLogoEl.src = logoUrl;
                this.previewLogoEl.style.display = 'block';
            } else {
                this.previewLogoEl.style.display = 'none';
                this.previewLogoEl.removeAttribute('src');
            }
        }

        // Animation de mise à jour
        this.animatePreviewUpdate();
    }

    updateBrandingPreview(chatbotName, logoUrl, logoPosition, logoSize) {
        if (!this.brandingPreview) return;

        // Nettoyer le contenu existant
        this.brandingPreview.innerHTML = '';

        // Créer le conteneur de branding
        const brandingContainer = document.createElement('div');
        brandingContainer.className = 'hotel-branding-container';
        brandingContainer.style.display = 'flex';
        brandingContainer.style.alignItems = 'center';
        brandingContainer.style.gap = '8px';

        // Créer l'élément logo si URL valide
        let logoElement = null;
        if (logoUrl && this.isValidImageUrl(logoUrl)) {
            logoElement = document.createElement('img');
            logoElement.src = logoUrl;
            logoElement.alt = 'Logo';
            logoElement.className = 'hotel-chatbot-logo preview-logo';
            logoElement.style.borderRadius = '4px';
            
            // Appliquer la taille
            const sizeMap = {
                'small': '20px',
                'medium': '30px',
                'large': '40px'
            };
            const size = sizeMap[logoSize] || '30px';
            logoElement.style.width = size;
            logoElement.style.height = size;
        }

        // Créer l'élément nom
        const nameElement = document.createElement('span');
        nameElement.className = 'preview-name';
        nameElement.textContent = chatbotName || 'Assistant Hôtel';
        nameElement.style.fontWeight = '600';
        nameElement.style.color = '#1f2937';

        // Positionner les éléments selon la position choisie
        if (logoElement) {
            if (logoPosition === 'left') {
                brandingContainer.appendChild(logoElement);
                brandingContainer.appendChild(nameElement);
            } else {
                brandingContainer.appendChild(nameElement);
                brandingContainer.appendChild(logoElement);
            }
        } else {
            brandingContainer.appendChild(nameElement);
        }

        this.brandingPreview.appendChild(brandingContainer);
    }

    animatePreviewUpdate() {
        if (this.brandingPreview) {
            this.brandingPreview.style.transform = 'scale(1.02)';
            this.brandingPreview.style.textShadow = '0 0 10px rgba(59, 130, 246, 0.5)';
            
            setTimeout(() => {
                this.brandingPreview.style.transform = 'scale(1)';
                this.brandingPreview.style.textShadow = 'none';
            }, 200);
        }
    }

    openMediaUploader() {
        // Vérifier si wp.media est disponible
        if (typeof wp === 'undefined' || !wp.media) {
            console.error('WordPress Media Library non disponible');
            alert('Erreur : La médiathèque WordPress n\'est pas disponible.');
            return;
        }

        // Créer l'uploader
        const mediaUploader = wp.media({
            title: 'Choisir un logo pour le chatbot',
            button: {
                text: 'Utiliser ce logo'
            },
            multiple: false,
            library: {
                type: 'image'
            }
        });

        // Quand une image est sélectionnée
        mediaUploader.on('select', () => {
            const attachment = mediaUploader.state().get('selection').first().toJSON();
            
            if (attachment && attachment.url) {
                // Mettre à jour le champ URL
                if (this.logoUrlInput) {
                    this.logoUrlInput.value = attachment.url;
                }
                
                // Mettre à jour l'aperçu
                this.updateLogoPreview();
                this.updatePreview();
                
                console.log('🖼️ Logo sélectionné:', attachment.url);
            }
        });

        // Ouvrir l'uploader
        mediaUploader.open();
    }

    removeLogo() {
        // Vider le champ URL
        if (this.logoUrlInput) {
            this.logoUrlInput.value = '';
        }
        
        // Mettre à jour les aperçus
        this.updateLogoPreview();
        this.updatePreview();
        
        console.log('🗑️ Logo supprimé');
    }

    isValidImageUrl(url) {
        if (!url) return false;
        
        // Vérification basique d'URL
        try {
            new URL(url);
        } catch {
            return false;
        }
        
        // Vérification des extensions d'image
        const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.svg', '.webp'];
        const urlLower = url.toLowerCase();
        
        return imageExtensions.some(ext => urlLower.includes(ext));
    }

    // Fonction utilitaire pour tests
    testPreview() {
        console.log('🧪 Test de l\'aperçu du logo');
        
        if (this.logoUrlInput) {
            this.logoUrlInput.value = 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=H';
        }
        
        this.updateLogoPreview();
        this.updatePreview();
    }
}

// Initialisation automatique
document.addEventListener('DOMContentLoaded', function() {
    console.log('🎨 Initialisation HotelChatbotBranding...');
    window.hotelChatbotBranding = new HotelChatbotBranding();
});

// Export pour utilisation externe
window.HotelChatbotBranding = HotelChatbotBranding;
