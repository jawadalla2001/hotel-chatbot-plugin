/**
 * Hotel Chatbot Client - Interface Moderne et Intelligente
 * Chatbot spécialisé dans les réservations hôtelières avec workflow RGPD
 * Version 2.2 - Reconstruction complète pour corriger les erreurs
 */

class HotelChatbotClient {
    constructor() {
        this.elements = {};
        this.state = {
            userName: '',
            userEmail: '',
            conversationId: null,
            sessionId: null,
            isTyping: false,
            lastMessageTime: null,
            messageCount: 0,
            language: (typeof hotelChatbotAjax !== 'undefined') ? hotelChatbotAjax.defaultLanguage : 'fr'
        };
        
        // Initialiser les réponses automatiques d'abord
        this.autoResponses = this.initAutoResponses();
        
        // Configuration dynamique basée sur les paramètres admin
        this.config = {
            ajaxUrl: (typeof hotelChatbotAjax !== 'undefined') ? hotelChatbotAjax.ajaxUrl : '/wp-admin/admin-ajax.php',
            nonce: (typeof hotelChatbotAjax !== 'undefined') ? hotelChatbotAjax.nonce : '',
            typingDelay: (typeof hotelChatbotAjax !== 'undefined') ? parseInt(hotelChatbotAjax.typingDelay) : 1500,
            welcomeDelay: 500,
            maxRetries: 3,
            maxMessages: (typeof hotelChatbotAjax !== 'undefined') ? parseInt(hotelChatbotAjax.maxMessages) : 100,
            enableSound: (typeof hotelChatbotAjax !== 'undefined') ? hotelChatbotAjax.enableSound === '1' : true,
            autoOpen: (typeof hotelChatbotAjax !== 'undefined') ? hotelChatbotAjax.autoOpen === '1' : false,
            requireName: (typeof hotelChatbotAjax !== 'undefined') ? hotelChatbotAjax.requireName === '1' : true,
            chatTitle: (typeof hotelChatbotAjax !== 'undefined') ? hotelChatbotAjax.chatTitle : 'Assistant Hôtel',
            avatarUrl: (typeof hotelChatbotAjax !== 'undefined') ? hotelChatbotAjax.avatarUrl : '',
            welcomeMessages: (typeof hotelChatbotAjax !== 'undefined') ? hotelChatbotAjax.welcomeMessages : {
                'fr': 'Bonjour ! Comment puis-je vous aider aujourd\'hui ?',
                'en': 'Hello! How can I help you today?',
                'es': '¡Hola! ¿Cómo puedo ayudarte hoy?',
                'ar': 'مرحبا! كيف يمكنني مساعدتك اليوم؟'
            },
            autoResponses: this.autoResponses,
            // Configuration des cookies
            enableCookies: (typeof hotelChatbotAjax !== 'undefined') ? hotelChatbotAjax.enableCookies === '1' : true,
            cookieExpirationDays: (typeof hotelChatbotAjax !== 'undefined') ? parseInt(hotelChatbotAjax.cookieExpirationDays) : 30
        };
        
        // Initialiser le gestionnaire de cookies
        this.cookieManager = null;
        if (typeof HotelChatbotCookieManager !== 'undefined') {
            this.cookieManager = new HotelChatbotCookieManager({
                enabled: this.config.enableCookies,
                expirationDays: this.config.cookieExpirationDays,
                maxMessages: this.config.maxMessages
            });
        }
        
        this.init();
    }

    // Initialisation du chatbot
    init() {
        if (!this.validateElements()) {
            console.log('Chatbot elements not found, skipping initialization');
            return;
        }

        // Version marker to verify correct asset is loaded
        try {
            console.info('[HotelChatbot] assets v2.8 loaded — bot:#F0F1F6 user:#A3A09A');
        } catch (e) {}

        this.bindEvents();
        this.setupValidation();
        this.preloadResponses();
        this.updateAvatars();
        this.ensureStatusDisplay();
        // Normaliser les classes des messages existants (sessions restaurées)
        this.normalizeMessageClasses();
        this.restoreSession();
        this.setupAutoOpen();
        this.trackEvent('chatbot_initialized');
    }

    // Validation des éléments DOM
    validateElements() {
        const requiredElements = {
            floatingBtn: 'chatbot-floating-btn',
            container: 'chatbot-container',
            closeBtn: 'close-chatbot',
            endConversationBtn: 'end-conversation',
            userEmailInput: 'user-email',
            userNameInput: 'user-name',
            startBtn: 'start-conversation',
            consentForm: 'consent-form',
            chatInterface: 'chat-interface',
            chatMessages: 'chat-messages',
            chatInput: 'chat-input',
            sendBtn: 'send-message',
            typingIndicator: 'typing-indicator'
        };

        for (const [key, id] of Object.entries(requiredElements)) {
            this.elements[key] = document.getElementById(id);
            if (!this.elements[key] && ['floatingBtn', 'container'].includes(key)) {
                return false;
            }
        }

        // Éléments par classe
        this.elements.suggestionBtns = document.querySelectorAll('.suggestion-btn');
        return true;
    }

    // Liaison des événements
    bindEvents() {
        // Événements principaux
        this.elements.floatingBtn?.addEventListener('click', () => this.toggleChatbot());
        this.elements.closeBtn?.addEventListener('click', () => this.closeChatbot());
        this.elements.endConversationBtn?.addEventListener('click', () => this.endConversation());
        this.elements.startBtn?.addEventListener('click', () => this.startConversation());
        this.elements.sendBtn?.addEventListener('click', () => this.sendMessage());

        // Événements clavier
        this.elements.chatInput?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        this.elements.userEmailInput?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                if (this.elements.startBtn && !this.elements.startBtn.disabled) {
                    this.startConversation();
                }
            }
        });

        this.elements.userNameInput?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                if (this.elements.startBtn && !this.elements.startBtn.disabled) {
                    this.startConversation();
                }
            }
        });

        // Suggestions intelligentes
        this.elements.suggestionBtns?.forEach(btn => {
            btn.addEventListener('click', () => this.handleSuggestionClick(btn));
        });

        // Auto-ouverture conditionnelle
        this.setupAutoOpen();
    }

    // Configuration de la validation en temps réel
    setupValidation() {
        if (!this.elements.userEmailInput || !this.elements.startBtn) return;

        this.elements.userEmailInput.addEventListener('input', () => {
            this.validateForm();
        });

        this.elements.userNameInput?.addEventListener('input', () => {
            this.validateForm();
        });

        // Validation initiale
        this.validateForm();
    }

    // Validation du formulaire
    validateForm() {
        const email = this.elements.userEmailInput?.value.trim();
        const name = this.elements.userNameInput?.value.trim();
        
        // L'email est toujours requis et doit être valide
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const isEmailValid = email && emailRegex.test(email);
        
        // Le nom est optionnel maintenant
        const isValid = isEmailValid;
        
        if (this.elements.startBtn) {
            this.elements.startBtn.disabled = !isValid;
            this.elements.startBtn.classList.toggle('enabled', isValid);
        }

        return isValid;
    }

    // Toggle du chatbot (afficher/cacher) avec animation
    toggleChatbot() {
        if (!this.elements.container) return;

        const isVisible = this.elements.container.classList.contains('visible');
        
        if (isVisible) {
            // Fermer le chatbot
            this.closeChatbot();
        } else {
            // Ouvrir le chatbot
            this.openChatbot();
        }
    }

    // Ouverture du chatbot avec animation
    openChatbot() {
        if (!this.elements.container) return;
        
        // Masquer le bouton flottant quand le chatbot s'ouvre
        this.elements.floatingBtn.style.display = 'none';
        
        // Afficher le container
        this.elements.container.style.display = 'flex';
        setTimeout(() => {
            this.elements.container.classList.add('visible');
            this.ensureStatusDisplay(); // Forcer l'affichage du statut
            this.playNotificationSound('open');
            this.trackEvent('chatbot_opened');
        }, 10);
        
        // Forcer l'affichage du statut plusieurs fois pour s'assurer qu'il apparaît
        setTimeout(() => this.ensureStatusDisplay(), 500);
        setTimeout(() => this.ensureStatusDisplay(), 1000);
        setTimeout(() => this.ensureStatusDisplay(), 2000);
    }

    // Fermeture du chatbot avec animation
    closeChatbot() {
        if (!this.elements.container) return;

        this.elements.container.classList.remove('visible');
        setTimeout(() => {
            this.elements.container.style.display = 'none';
            
            // Réafficher le bouton flottant quand le chatbot se ferme
            if (this.elements.floatingBtn) {
                this.elements.floatingBtn.style.display = 'flex';
            }
            
            this.trackEvent('chatbot_closed');
        }, 300);
    }

    // Terminer la conversation proprement
    async endConversation() {
        if (!this.state.conversationId) {
            console.log('Aucune conversation active à terminer');
            return;
        }

        // Demander confirmation
        const confirmed = confirm(
            'Êtes-vous sûr de vouloir terminer cette conversation ?\n\n' +
            'Vos informations et l\'historique de vos messages seront conservés.\n' +
            'Vous pourrez reprendre une nouvelle conversation en gardant l\'historique complet.'
        );

        if (!confirmed) {
            return;
        }

        try {
            // Marquer la conversation comme terminée côté serveur
            await this.markConversationAsEnded();

            // Sauvegarder les informations utilisateur avant de nettoyer
            const userInfo = {
                userName: this.state.userName,
                userEmail: this.state.userEmail
            };

            // Supprimer seulement les messages et conversation ID des cookies
            this.clearConversationData();

            // Réinitialiser l'état de conversation mais conserver les infos utilisateur
            this.resetConversationState();
            this.state.userName = userInfo.userName;
            this.state.userEmail = userInfo.userEmail;

            // Retourner au formulaire de consentement avec données pré-remplies
            this.returnToConsentForm();

            // Afficher un message de confirmation
            this.showEndConversationMessage();

            this.trackEvent('conversation_ended_by_user');

        } catch (error) {
            console.error('Erreur lors de la fin de conversation:', error);
            alert('Une erreur est survenue lors de la fin de conversation. Veuillez réessayer.');
        }
    }

    // Démarrage de la conversation
    async startConversation() {
        if (!this.validateForm()) return;

        const email = this.elements.userEmailInput.value.trim();
        const name = this.elements.userNameInput?.value.trim() || '';
        
        // L'email est l'identifiant principal, le nom est optionnel
        this.state.userEmail = email;
        this.state.userName = name || 'Client';

        try {
            // Afficher le loader
            this.showLoader(this.elements.startBtn);

            // Vérifier si l'utilisateur a déjà des données sauvegardées
            let shouldCreateNewConversation = true;
            
            if (this.cookieManager && this.config.enableCookies) {
                const existingData = this.cookieManager.getSessionData();
                console.log('🍪 Données existantes trouvées:', existingData);
                
                if (existingData && 
                    existingData.clientEmail === email && 
                    existingData.clientName === name) {
                    
                    console.log('🍪 Utilisateur reconnu, reprise de la session existante');
                    
                    // Utiliser les données existantes
                    this.state.sessionId = existingData.sessionId;
                    shouldCreateNewConversation = false;
                    
                    // Transition directe vers le chat
                    this.transitionToChat();
                    
                    // Afficher le message de bienvenue avec bouton d'historique
                    setTimeout(() => {
                        this.showReturningUserMessage();
                    }, this.config.welcomeDelay);
                    
                    return; // Sortir de la fonction
                }
            }

            // Si pas de session existante, créer une nouvelle conversation
            if (shouldCreateNewConversation) {
                await this.createConversation(this.state.userName);
            }
            
            // Transition vers l'interface de chat
            this.transitionToChat();
            
            // Message de bienvenue personnalisé
            setTimeout(() => {
                this.showWelcomeMessage();
            }, this.config.welcomeDelay);

        } catch (error) {
            this.handleError('Erreur lors du démarrage de la conversation', error);
        } finally {
            this.hideLoader(this.elements.startBtn);
        }
    }

    // Transition vers l'interface de chat
    transitionToChat() {
        if (!this.elements.consentForm || !this.elements.chatInterface) return;

        // Masquer le formulaire de consentement
        this.elements.consentForm.style.display = 'none';
        
        // Afficher l'interface de chat
        this.elements.chatInterface.style.display = 'flex';
        
        // Focus sur le champ de saisie
        if (this.elements.chatInput) {
            setTimeout(() => {
                this.elements.chatInput.focus();
            }, 300);
        }
        
        // Afficher le bouton "Terminer la conversation"
        this.showEndConversationButton();
        
        // Sauvegarder la session après la transition
        setTimeout(() => {
            this.saveSessionData();
        }, 500);
        
        this.trackEvent('chat_interface_shown');
    }

    // Afficher le bouton "Terminer la conversation"
    showEndConversationButton() {
        if (!this.elements.endConversationBtn) return;
        
        this.elements.endConversationBtn.style.display = 'flex';
    }

    // Message de bienvenue intelligent avec paramètres dynamiques
    showWelcomeMessage() {
        // Utiliser le message personnalisé depuis les paramètres admin
        const customWelcome = this.config.welcomeMessages[this.state.language] || 
                             this.config.welcomeMessages['fr'] || 
                             'Bonjour ! Comment puis-je vous aider aujourd\'hui ?';
        
        // Personnaliser avec le nom de l'utilisateur si requis
        let personalizedWelcome;
        if (this.config.requireName && this.state.userName) {
            // Ajouter le nom au début du message
            personalizedWelcome = `Bonjour ${this.state.userName} ! 👋\n\n${customWelcome}`;
        } else {
            personalizedWelcome = customWelcome;
        }

        // Afficher le message de bienvenue
        this.addMessage('bot', personalizedWelcome, true);
        
        return personalizedWelcome;
    }

    // Gestion des clics sur suggestions
    handleSuggestionClick(btn) {
        const question = btn.getAttribute('data-question');
        const category = btn.getAttribute('data-category');
        
        if (!question) return;

        // Animation du bouton
        btn.style.transform = 'scale(0.95)';
        setTimeout(() => {
            btn.style.transform = 'scale(1)';
        }, 150);

        // Envoyer la question comme message utilisateur
        this.sendMessage(question, 'user');
        
        this.trackEvent('suggestion_clicked', { question, category });
    }

    // Forcer l'affichage du statut "En ligne • Répond immédiatement" sans aucun cadre/halo
    ensureStatusDisplay() {
        // Always place the indicator under the title inside `.branding-text`,
        // fallback to `.hotel-branding` if needed
        let brandingContainer = document.querySelector('.chatbot-header .branding-text');
        if (!brandingContainer) {
            brandingContainer = document.querySelector('.chatbot-header .hotel-branding');
        }
        if (!brandingContainer) return;

        // Supprimer tout ancien indicateur injecté
        brandingContainer.querySelectorAll('.forced-status-indicator').forEach(n => n.remove());

        // Regrouper logo + titre sur la même ligne via un wrapper `.logo-title-row`
        let titleRow = brandingContainer.querySelector('.logo-title-row');
        if (!titleRow) {
            titleRow = document.createElement('div');
            titleRow.className = 'logo-title-row';
            // Insérer le wrapper au début
            brandingContainer.insertBefore(titleRow, brandingContainer.firstChild);
        }

        // Toujours tenter de (re)déplacer logo + titre dans la row (idempotent)
        // Élargir la détection du logo et éviter tout élément de la .status-line
        const logo = brandingContainer.querySelector(
            '.hotel-chatbot-logo, .branding-logo, .chatbot-logo, .logo, .brand-logo, .site-logo, .branding-text img, .hotel-branding img, svg:not([aria-hidden="true"])'
        );
        const title = brandingContainer.querySelector(
            '.hotel-name, .hotel-chatbot-title, .assistant-title, .chatbot-title, [data-chatbot-title], .chatbot-header-title, .branding-title, h1, h2, h3'
        );
        if (logo && !logo.closest('.status-line') && logo.parentElement !== titleRow) {
            titleRow.appendChild(logo);
        }
        if (title && !title.closest('.status-line') && title.parentElement !== titleRow) {
            titleRow.appendChild(title);
        }

        // Créer ou corriger une .status-line native
        let statusLine = brandingContainer.querySelector('.status-line');
        if (!statusLine) {
            statusLine = document.createElement('div');
            statusLine.className = 'status-line';
        }

        // Assurer la présence d'un wrapper interne pour pouvoir décaler sans casser le layout
        let inner = statusLine.querySelector('.status-inner');
        if (!inner) {
            inner = document.createElement('div');
            inner.className = 'status-inner';
            // si des enfants existent déjà, on les déplace dedans
            while (statusLine.firstChild) {
                inner.appendChild(statusLine.firstChild);
            }
            statusLine.appendChild(inner);
        }

        let dot = inner.querySelector('.online-indicator');
        if (!dot) {
            dot = document.createElement('span');
            dot.className = 'online-indicator';
            inner.insertBefore(dot, inner.firstChild || null);
        }

        let text = inner.querySelector('.status-text');
        if (!text) {
            text = document.createElement('span');
            text.className = 'status-text';
            inner.appendChild(text);
        }
        if (!text.textContent || text.textContent.trim() === '') {
            text.textContent = 'En ligne • Répond immédiatement';
        }

        // Enforce visibility inline to beat any conflicting rules
        statusLine.style.display = 'flex';
        statusLine.style.visibility = 'visible';
        statusLine.style.opacity = '1';
        statusLine.style.marginTop = '6px';

        // Insérer juste après le titre si possible
        const titleRowFound = brandingContainer.querySelector('.logo-title-row')
                           || brandingContainer.querySelector('.hotel-title-container');
        if (titleRowFound && titleRowFound.parentNode === brandingContainer) {
            titleRowFound.insertAdjacentElement('afterend', statusLine);
        } else if (!statusLine.parentElement) {
            brandingContainer.appendChild(statusLine);
        }

        // Aligner précisément le statut sous le bloc titre+logo (centre-à-centre)
        const alignUnderTitle = () => {
            const innerEl = statusLine.querySelector('.status-inner');
            const titleEl = brandingContainer.querySelector('.logo-title-row') || brandingContainer.querySelector('.hotel-title-container');
            if (!innerEl || !titleEl) return;
            // reset to measure natural position
            innerEl.style.transform = 'translateX(0px)';
            const titleRect = titleEl.getBoundingClientRect();
            const innerRect = innerEl.getBoundingClientRect();
            const delta = (titleRect.left + titleRect.width / 2) - (innerRect.left + innerRect.width / 2);
            innerEl.style.transform = `translateX(${Math.round(delta)}px)`;
        };

        // Debounced resize handler to keep alignment on window resizes
        if (!statusLine.dataset.alignListenerAttached) {
            let resizeRaf = null;
            const onResize = () => {
                if (resizeRaf) cancelAnimationFrame(resizeRaf);
                resizeRaf = requestAnimationFrame(alignUnderTitle);
            };
            window.addEventListener('resize', onResize);
            statusLine.dataset.alignListenerAttached = '1';
        }

        // Align now and after a tick (fonts/images)
        alignUnderTitle();
        setTimeout(alignUnderTitle, 0);

        try { console.info('[HotelChatbot] status-line ensured and aligned under title'); } catch(e) {}
    }
    
    ensureStatusDisplayAgain() {
        const statusElements = document.querySelectorAll('.chatbot-container .status-line, .chatbot-container .online-indicator, .chatbot-container .status-text');
        statusElements.forEach(element => {
            if (element) {
                element.style.display = element.classList.contains('status-line') ? 'flex' : 'block';
                element.style.visibility = 'visible';
                element.style.opacity = '1';
                element.style.zIndex = '999';
            }
        });
        console.log('🔄 Status display re-enforced');
    }

    // Envoi de message utilisateur
    sendMessage(messageText = null, sender = 'user') {
        let message;
        
        if (messageText) {
            // Message fourni directement (ex: suggestion)
            message = messageText;
        } else {
            // Message depuis l'input
            const input = this.elements.chatInput;
            if (!input) return;
            
            message = input.value.trim();
            if (!message) return;
            
            input.value = '';
        }

        // Ajouter le message utilisateur
        this.addMessage('user', message);

        // Traiter le message
        this.processMessage(message);

        this.trackEvent('message_sent', { message: message.substring(0, 50) });
    }

    // Traitement intelligent des messages
    async processMessage(message, category = null) {
        this.showTypingIndicator();

        try {
            // Vérifier les réponses automatiques
            const autoResponse = this.getAutoResponse(message, category);
            
            if (autoResponse) {
                setTimeout(() => {
                    this.hideTypingIndicator();
                    this.addMessage('bot', autoResponse);
                }, this.config.typingDelay);
            } else {
                // Envoyer au serveur pour traitement IA
                await this.sendMessageToServer(message);
            }

        } catch (error) {
            this.hideTypingIndicator();
            this.handleError('Erreur lors du traitement du message', error);
        }
    }

    // Système de réponses automatiques intelligentes
    getAutoResponse(message, category) {
        const responses = this.config.autoResponses;
        const messageLower = message.toLowerCase();

        // Réponses par catégorie
        if (category && responses.categories[category]) {
            return responses.categories[category];
        }

        // Réponses par mots-clés
        for (const [keywords, response] of Object.entries(responses.keywords)) {
            if (keywords.split('|').some(keyword => messageLower.includes(keyword))) {
                return typeof response === 'function' ? response(this.state.userName) : response;
            }
        }

        return null;
    }

    // Initialisation des réponses automatiques
    initAutoResponses() {
        return {
            categories: {
                availability: `Parfait ! Pour vérifier nos disponibilités, j'ai besoin de quelques informations :\n\n📅 Quelles sont vos dates de séjour ?\n👥 Combien de personnes ?\n🏨 Avez-vous une préférence pour le type de chambre ?`,
                pricing: `Je serais ravi de vous présenter nos tarifs ! 💰\n\nNos prix varient selon :\n• La période de séjour\n• Le type de chambre\n• Les services inclus\n\nPouvez-vous me préciser vos dates pour vous donner un devis personnalisé ?`,
                info: `⏰ Nos horaires :\n\n• Check-in : à partir de 15h00\n• Check-out : jusqu'à 11h00\n\n💡 Astuce : Un check-in anticipé ou check-out tardif peut être possible selon disponibilité (supplément éventuel).`,
                services: `Nous proposons de nombreux services pour rendre votre séjour agréable ! ✨\n\nSouhaitez-vous des informations sur :\n• Restaurant et petit-déjeuner 🍳\n• Parking et accès 🚗\n• WiFi et équipements 📶\n• Services de conciergerie 🛎️`,
                policies: `🐕 Politique animaux :\n\nNous accueillons vos compagnons à quatre pattes avec plaisir !\n• Supplément : 15€/nuit/animal\n• Animaux acceptés : chiens et chats\n• Poids maximum : 20kg\n\nMerci de nous prévenir lors de la réservation.`,
                booking: `📝 Gestion de réservation :\n\n• Modification : possible jusqu'à 24h avant l'arrivée\n• Annulation gratuite : jusqu'à 48h avant\n• Annulation tardive : 1 nuit facturée\n\nAvez-vous un numéro de réservation à modifier ?`
            },
            keywords: {
                'bonjour|salut|hello|bonsoir': (name) => `Bonjour ${name} ! Comment puis-je vous aider avec votre séjour ? 😊`,
                'merci|thanks': `Je vous en prie ! N'hésitez pas si vous avez d'autres questions. 😊`,
                'au revoir|bye|à bientôt': `Au revoir ! J'espère vous accueillir bientôt dans notre hôtel. À très bientôt ! 👋`,
                'prix|tarif|coût|combien': `Pour vous donner un tarif précis, j'ai besoin de connaître vos dates de séjour. Quand souhaitez-vous réserver ? 📅`,
                'disponible|libre|dispo': `Je vérifie nos disponibilités ! Quelles sont vos dates de séjour et pour combien de personnes ? 🏨`,
                'wifi|internet|connexion': `📶 WiFi gratuit et haut débit dans tout l'hôtel ! Code fourni à l'accueil.`,
                'parking|voiture|garer': `🚗 Parking privé sécurisé disponible :\n• Gratuit pour nos clients\n• Accès 24h/24\n• Places limitées (réservation recommandée)`,
                'petit-déjeuner|breakfast|déjeuner': `🍳 Petit-déjeuner buffet :\n• Continental et chaud\n• 7h-10h en semaine, 7h30-10h30 weekend\n• 18€/personne\n• Inclus dans certaines offres`,
                'annuler|annulation|modifier': `Pour modifier ou annuler votre réservation, j'ai besoin de votre numéro de confirmation. L'avez-vous ? 📝`,
                'problème|erreur|bug|aide': `Je suis désolé pour ce désagrément. Pouvez-vous me décrire le problème ? Je vais vous aider à le résoudre. 🛠️`
            }
        };
    }

    // Affichage de l'indicateur de frappe
    showTypingIndicator() {
        if (!this.elements.typingIndicator) return;
        
        this.state.isTyping = true;
        this.elements.typingIndicator.style.display = 'flex';
        this.scrollToBottom();
    }

    // Masquage de l'indicateur de frappe
    hideTypingIndicator() {
        if (!this.elements.typingIndicator) return;
        
        this.state.isTyping = false;
        this.elements.typingIndicator.style.display = 'none';
    }

    // Ajout de message avec animations
    addMessage(sender, content, isWelcome = false) {
        if (!this.elements.chatMessages) return;

        const messageElement = this.createMessageElement(sender, content, isWelcome);
        this.elements.chatMessages.appendChild(messageElement);
        
        // Jouer le son de notification pour les messages bot
        if (sender === 'bot' && !isWelcome) {
            this.playNotificationSound('message');
        }
        
        this.state.messageCount++;
        this.state.lastMessageTime = new Date();
        
        // Sauvegarder la session après chaque message
        setTimeout(() => {
            this.saveSessionData();
        }, 100);
        
        // Vérifier la limite de messages
        this.checkMessageLimit();
        
        this.scrollToBottom();
        this.trackEvent('message_added', { sender, messageCount: this.state.messageCount });
    }
    
    // Vérification de la limite de messages
    checkMessageLimit() {
        const limit = this.config.maxMessages;
        const warningThreshold = Math.floor(limit * 0.8); // Avertir à 80% de la limite
        
        if (this.state.messageCount >= limit) {
            // Limite atteinte - désactiver l'envoi de messages
            if (this.elements.chatInput) {
                this.elements.chatInput.disabled = true;
                this.elements.chatInput.placeholder = 'Limite de messages atteinte';
            }
            
            if (this.elements.sendBtn) {
                this.elements.sendBtn.disabled = true;
            }
            
            // Message d'information
            const limitMessage = `📊 Limite de conversation atteinte (${limit} messages).\n\n` +
                               `Pour continuer à discuter :\n` +
                               `📞 Appelez-nous : 01 23 45 67 89\n` +
                               `✉️ Email : contact@hotel-excellence.com\n` +
                               `🌐 Site web : www.hotel-excellence.com`;
            
            setTimeout(() => {
                this.addMessage('bot', limitMessage);
            }, 1000);
            
        } else if (this.state.messageCount >= warningThreshold) {
            // Avertissement proche de la limite
            const remaining = limit - this.state.messageCount;
            if (remaining === 5 || remaining === 10) {
                const warningMessage = `⚠️ Plus que ${remaining} messages disponibles dans cette conversation.`;
                setTimeout(() => {
                    this.addMessage('bot', warningMessage);
                }, 500);
            }
        }
    }

    // Création d'élément de message
    createMessageElement(sender, content, isWelcome = false) {
        const messageDiv = document.createElement('div');
        
        // Gestion spéciale pour les messages système (séparateurs)
        if (sender === 'system') {
            messageDiv.className = 'message system-separator';
            messageDiv.innerHTML = `
                <div class="separator-content">
                    <div class="separator-line"></div>
                    <div class="separator-text">${content}</div>
                    <div class="separator-line"></div>
                </div>
            `;
            
            // Ajouter les styles inline pour le séparateur
            messageDiv.style.cssText = `
                text-align: center;
                margin: 20px 0;
                opacity: 0.7;
            `;
            
            const separatorContent = messageDiv.querySelector('.separator-content');
            if (separatorContent) {
                separatorContent.style.cssText = `
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 15px;
                `;
            }
            
            const separatorLines = messageDiv.querySelectorAll('.separator-line');
            separatorLines.forEach(line => {
                line.style.cssText = `
                    flex: 1;
                    height: 1px;
                    background: linear-gradient(90deg, transparent, #ddd, transparent);
                `;
            });
            
            const separatorText = messageDiv.querySelector('.separator-text');
            if (separatorText) {
                separatorText.style.cssText = `
                    color: #666;
                    font-size: 12px;
                    font-style: italic;
                    white-space: nowrap;
                    padding: 0 10px;
                `;
            }
            
            return messageDiv;
        }
        
        // Gestion normale pour les messages user/bot
        if (sender === 'user') {
            // Ajouter à la fois 'user' et 'user-message' pour compatibilité
            messageDiv.className = 'message user user-message';
        } else {
            messageDiv.className = 'message bot';
        }
        
        const avatar = this.createAvatarElement(sender);
        const contentDiv = this.createMessageContent(content, sender);
        
        if (sender === 'user') {
            messageDiv.appendChild(contentDiv);
            messageDiv.appendChild(avatar);
        } else {
            messageDiv.appendChild(avatar);
            messageDiv.appendChild(contentDiv);
        }

        return messageDiv;
    }

    // Création d'avatar
    createAvatarElement(sender) {
        const avatarDiv = document.createElement('div');
        avatarDiv.className = 'message-avatar';
        
        if (sender === 'bot') {
            // Utiliser l'avatar personnalisé si disponible, sinon le SVG par défaut
            if (this.config.avatarUrl) {
                avatarDiv.innerHTML = `
                    <img src="${this.config.avatarUrl}" 
                         alt="Avatar du chatbot" 
                         class="message-avatar-img"
                         style="width: 32px; height: 32px; border-radius: 50%; object-fit: cover;"
                         onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" 
                         style="width: 100%; height: 100%; border-radius: 50%; display: none;">
                        <circle cx="12" cy="12" r="10" fill="url(#messageGradient)"></circle>
                        <path d="M12 15C14.2091 15 16 16.7909 16 19H8C8 16.7909 9.79086 15 12 15Z" fill="#ffffff"></path>
                        <circle cx="12" cy="10" r="3" fill="#ffffff"></circle>
                        <defs>
                            <linearGradient id="messageGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" style="stop-color:#3b82f6;stop-opacity:1" />
                                <stop offset="100%" style="stop-color:#1d4ed8;stop-opacity:1" />
                            </linearGradient>
                        </defs>
                    </svg>
                `;
            } else {
                avatarDiv.innerHTML = `
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: 100%; border-radius: 50%;">
                        <path d="M12 15C14.2091 15 16 16.7909 16 19H8C8 16.7909 9.79086 15 12 15Z" fill="#666666"></path>
                        <circle cx="12" cy="10" r="3" fill="#666666"></circle>
                    </svg>
                `;
            }
        } else {
            avatarDiv.innerHTML = `
                <div style="width: 100%; height: 100%; background: linear-gradient(135deg, #6b7280, #4b5563); border-radius: 50%; display: grid; place-items: center; color: white; font-weight: bold; font-size: 14px;">
                    <span class="avatar-initial">${this.state.userName.charAt(0).toUpperCase()}</span>
                </div>
            `;
        }
        
        return avatarDiv;
    }

    // Création du contenu du message
    createMessageContent(content, sender) {
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        // Forcer le style des bulles (avec !important) pour éviter tout override externe
        if (sender === 'user') {
            contentDiv.style.setProperty('background', '#A3A09A', 'important');
            contentDiv.style.setProperty('color', '#ffffff', 'important');
            contentDiv.style.setProperty('border', '1px solid #A3A09A', 'important');
            // Forcer la couleur blanche avec toutes les propriétés possibles
            contentDiv.style.setProperty('-webkit-text-fill-color', '#ffffff', 'important');
            contentDiv.style.setProperty('text-shadow', '0 1px 2px rgba(0, 0, 0, 0.3)', 'important');
        } else {
            contentDiv.style.setProperty('background', '#F0F1F6', 'important');
            contentDiv.style.setProperty('color', '#1f2937', 'important');
            contentDiv.style.setProperty('border', '1px solid #E2E8F0', 'important');
        }

        // Conteneur texte
        const textP = document.createElement('p');
        textP.className = 'message-text';
        textP.innerHTML = this.formatMessageContent(content);
        if (sender === 'user') {
            // Triple sécurité: couleur blanche sur l'élément texte avec toutes les propriétés
            textP.style.setProperty('color', '#ffffff', 'important');
            textP.style.setProperty('-webkit-text-fill-color', '#ffffff', 'important');
            textP.style.setProperty('text-shadow', '0 1px 2px rgba(0, 0, 0, 0.3)', 'important');
            
            // Forcer aussi sur tous les éléments enfants potentiels
            setTimeout(() => {
                const allElements = textP.querySelectorAll('*');
                allElements.forEach(el => {
                    el.style.setProperty('color', '#ffffff', 'important');
                    el.style.setProperty('-webkit-text-fill-color', '#ffffff', 'important');
                });
            }, 0);
        }

        const timeSpan = document.createElement('div');
        timeSpan.className = 'message-time';
        timeSpan.textContent = this.formatTime(new Date());

        contentDiv.appendChild(textP);
        contentDiv.appendChild(timeSpan);

        return contentDiv;
    }

    // Formatage du contenu des messages
    formatMessageContent(content) {
        return content
            .replace(/\n/g, '<br>')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>');
    }

    // Formatage de l'heure
    formatTime(date) {
        return date.toLocaleTimeString('fr-FR', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
    }

    // Défilement automatique
    scrollToBottom() {
        if (!this.elements.chatMessages) return;
        
        setTimeout(() => {
            this.elements.chatMessages.scrollTop = this.elements.chatMessages.scrollHeight;
        }, 100);
    }

    // Normaliser les classes des messages déjà présents dans le DOM (historique)
    normalizeMessageClasses() {
        try {
            const container = this.elements.chatMessages || document.getElementById('chat-messages');
            if (!container) return;
            container.querySelectorAll('.message.user-message:not(.user)').forEach(el => {
                el.classList.add('user');
            });
        } catch (e) {
            console.warn('normalizeMessageClasses error', e);
        }
    }

    // Création de conversation (AJAX)
    async createConversation(clientName) {
        if (typeof hotelChatbotAjax === 'undefined') {
            throw new Error('Configuration AJAX manquante');
        }

        const formData = new FormData();
        formData.append('action', 'hotel_chatbot_message');
        formData.append('nonce', hotelChatbotAjax.nonce);
        formData.append('client_name', clientName);
        formData.append('client_email', this.state.userEmail);
        formData.append('message', `Nouvelle conversation démarrée par ${clientName}`);

        const response = await fetch(hotelChatbotAjax.ajaxurl, {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            throw new Error(`Erreur HTTP: ${response.status}`);
        }

        const data = await response.json();
        
        if (data.success) {
            this.state.conversationId = data.data.conversation_id;
        } else {
            throw new Error(data.data || 'Erreur lors de la création de la conversation');
        }
    }

    // Envoi de message au serveur avec gestion IA
    async sendMessageToServer(message) {
        try {
            // Afficher un indicateur de traitement intelligent
            this.showChatGPTIndicator();

            const formData = new FormData();
            formData.append('action', 'hotel_chatbot_message');
            formData.append('nonce', hotelChatbotAjax.nonce);
            formData.append('message', message);
            formData.append('client_name', this.state.userName);
            formData.append('client_email', this.state.userEmail);
            formData.append('language', this.state.language);
            
            if (this.state.conversationId) {
                formData.append('conversation_id', this.state.conversationId);
            }
            
            // Ajouter le session_id pour la persistance des cookies
            if (this.state.sessionId) {
                formData.append('session_id', this.state.sessionId);
            } else if (this.cookieManager) {
                // Générer un nouveau session_id si nécessaire
                this.state.sessionId = this.cookieManager.generateSessionId();
                formData.append('session_id', this.state.sessionId);
            }

            console.log('Envoi des données:', {
                message: message,
                client_name: this.state.userName,
                client_email: this.state.userEmail,
                language: this.state.language,
                conversation_id: this.state.conversationId
            });

            const response = await fetch(hotelChatbotAjax.ajaxurl, {
                method: 'POST',
                body: formData
            });

            console.log('Statut de la réponse:', response.status);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            console.log('Données reçues du serveur:', data);
            
            this.hideChatGPTIndicator();

            if (data.success) {
                // Sauvegarder l'ID de conversation et session_id
                if (data.data.conversation_id) {
                    this.state.conversationId = data.data.conversation_id;
                }
                if (data.data.session_id) {
                    this.state.sessionId = data.data.session_id;
                }

                // Afficher la réponse - utiliser addMessage normal au lieu de addAIMessage
                this.addMessage('bot', data.data.response);
                
                // Sauvegarder la session complète dans les cookies
                this.saveSessionData();
                this.saveConversationHistory();
                
                // Tracking pour analytics
                this.trackEvent('chatgpt_response_received', { 
                    message_length: data.data.response.length,
                    conversation_id: this.state.conversationId 
                });

            } else {
                console.error('Erreur du serveur:', data.data);
                // Afficher le message d'erreur du serveur s'il existe
                const errorMessage = data.data || 'Erreur inconnue du serveur';
                this.addMessage('bot', `Désolé, une erreur s'est produite : ${errorMessage}`);
            }

        } catch (error) {
            this.hideChatGPTIndicator();
            console.error('Erreur lors de l\'envoi du message:', error);
            
            // Message d'erreur plus informatif
            this.addMessage('bot', 
                `Désolé ${this.state.userName}, je rencontre une difficulté technique (${error.message}). ` +
                `Pouvez-vous reformuler votre question ou contacter notre réception ? 📞`
            );
            
            this.trackEvent('chatgpt_error', { error: error.message });
        }
    }

    // Indicateur de traitement intelligent
    showChatGPTIndicator() {
        this.hideTypingIndicator(); // Masquer l'indicateur normal
        
        if (!this.elements.chatMessages) return;

        // Créer un indicateur de traitement personnalisé
        const indicatorDiv = document.createElement('div');
        indicatorDiv.className = 'message bot-message ai-thinking';
        indicatorDiv.innerHTML = `
            <div class="message-avatar">
                <div class="avatar-gradient">🏨</div>
            </div>
            <div class="message-content">
                <div class="ai-loader">
                    <div class="ai-dots">
                        <span></span>
                        <span></span>
                        <span></span>
                    </div>
                    <div class="ai-text">Notre assistant analyse votre demande...</div>
                </div>
            </div>
        `;
        
        indicatorDiv.id = 'ai-indicator';
        this.elements.chatMessages.appendChild(indicatorDiv);
        this.scrollToBottom();
    }

    // Masquer l'indicateur de traitement
    hideChatGPTIndicator() {
        const indicator = document.getElementById('ai-indicator');
        if (indicator) {
            indicator.remove();
        }
    }

    // Ajouter un message intelligent avec animation spéciale
    addChatGPTMessage(content) {
        if (!this.elements.chatMessages) return;

        const messageDiv = document.createElement('div');
        messageDiv.className = 'message bot-message ai-message';
        
        messageDiv.innerHTML = `
            <div class="message-avatar">
                <div class="avatar-gradient">🏨</div>
            </div>
            <div class="message-content">
                <div class="message-text">${this.formatMessage(content)}</div>
                <div class="message-time">${this.getCurrentTime()}</div>
                <div class="ai-badge">Assistant Hôtelier</div>
            </div>
        `;

        // Animation d'apparition
        messageDiv.style.opacity = '0';
        messageDiv.style.transform = 'translateY(20px)';
        
        this.elements.chatMessages.appendChild(messageDiv);
        
        // Effet de typing pour le contenu
        this.typeWriterEffect(messageDiv.querySelector('.message-text'), content);
        
        // Animation d'entrée
        setTimeout(() => {
            messageDiv.style.transition = 'all 0.3s ease';
            messageDiv.style.opacity = '1';
            messageDiv.style.transform = 'translateY(0)';
        }, 100);

        this.scrollToBottom();
    }

    // Effet machine à écrire pour les réponses intelligentes
    typeWriterEffect(element, text) {
        element.innerHTML = '';
        let index = 0;
        
        const typeInterval = setInterval(() => {
            if (index < text.length) {
                element.innerHTML += text.charAt(index);
                index++;
                this.scrollToBottom();
            } else {
                clearInterval(typeInterval);
            }
        }, 30); // Vitesse de frappe
    }

    // Gestion des erreurs
    handleError(message, error) {
        console.error(message, error);
        
        // Jouer le son d'erreur
        this.playNotificationSound('error');
        
        if (this.elements.chatMessages) {
            const errorMessage = `Désolé ${this.state.userName || 'Client'}, ${message.toLowerCase()}. \n\n` +
                               `📞 Vous pouvez :\n` +
                               `• Réessayer dans quelques instants\n` +
                               `• Contacter notre réception au 01 23 45 67 89\n` +
                               `• Nous écrire à contact@hotel-excellence.com`;
            this.addMessage('bot', errorMessage);
        }
        
        this.trackEvent('error_occurred', { message, error: error.message });
    }

    // Affichage du loader
    showLoader(button) {
        if (!button) return;
        
        button.disabled = true;
        button.style.opacity = '0.7';
        button.innerHTML = '<span>Connexion...</span>';
    }

    // Masquage du loader
    hideLoader(button) {
        if (!button) return;
        
        button.disabled = false;
        button.style.opacity = '1';
        button.innerHTML = '<span class="btn-text">Commencer la conversation</span>';
    }

    // Configuration de l'auto-ouverture
    setupAutoOpen() {
        if (!this.config.autoOpen) {
            return;
        }
        
        // Délai d'auto-ouverture (par défaut 10 secondes)
        const autoOpenDelay = 10000;
        
        console.log('Auto-ouverture programmée dans', autoOpenDelay / 1000, 'secondes');
        
        setTimeout(() => {
            // Vérifier que le chatbot n'est pas déjà ouvert
            if (!this.elements.container?.classList.contains('visible')) {
                console.log('Auto-ouverture du chatbot');
                this.openChatbot();
                this.preloadResponses();
                this.updateAvatars();
                this.trackEvent('chatbot_initialized');
            }
        }, autoOpenDelay);
    }

    // Mise à jour des avatars avec l'image personnalisée
    updateAvatars() {
        if (!this.config.avatarUrl) {
            return; // Pas d'avatar personnalisé, garder les SVG par défaut
        }
        
        console.log('Mise à jour des avatars avec l\'image personnalisée:', this.config.avatarUrl);
        
        // Mettre à jour l'avatar du bouton flottant
        const floatingAvatar = document.querySelector('#chatbot-floating-btn .avatar-image');
        if (floatingAvatar && floatingAvatar.tagName === 'svg') {
            const img = document.createElement('img');
            img.src = this.config.avatarUrl;
            img.alt = 'Avatar du chatbot';
            img.className = 'avatar-image';
            img.style.cssText = 'width: 100%; height: 100%; border-radius: 50%; object-fit: cover;';
            
            floatingAvatar.parentNode.replaceChild(img, floatingAvatar);
        }
        
        // Mettre à jour l'avatar du message de bienvenue
        const welcomeAvatar = document.querySelector('.welcome-message .avatar');
        if (welcomeAvatar && welcomeAvatar.tagName === 'svg') {
            const img = document.createElement('img');
            img.src = this.config.avatarUrl;
            img.alt = 'Avatar du chatbot';
            img.className = 'avatar';
            img.style.cssText = 'width: 48px; height: 48px; border-radius: 50%; object-fit: cover;';
            
            welcomeAvatar.parentNode.replaceChild(img, welcomeAvatar);
        }
        
        // Mettre à jour tous les avatars existants dans les messages
        const messageAvatars = document.querySelectorAll('.message-avatar svg');
        messageAvatars.forEach(avatar => {
            const img = document.createElement('img');
            img.src = this.config.avatarUrl;
            img.alt = 'Avatar du chatbot';
            img.className = 'message-avatar-img';
            img.style.cssText = 'width: 32px; height: 32px; border-radius: 50%; object-fit: cover;';
            
            avatar.parentNode.replaceChild(img, avatar);
        });
    }

    // Préchargement des réponses
    preloadResponses() {
        // Précharger les réponses automatiques pour améliorer les performances
        this.config.autoResponses;
    }

    // Suivi des événements (analytics)
    trackEvent(eventName, data = {}) {
        if (typeof gtag !== 'undefined') {
            gtag('event', eventName, {
                event_category: 'hotel_chatbot',
                ...data
            });
        }
        
        console.log(`[Chatbot Event] ${eventName}:`, data);
    }
    
    // Système de sons de notification
    playNotificationSound(type = 'message') {
        // Vérifier si les sons sont activés dans les paramètres
        if (!this.config.enableSound) {
            return;
        }
        
        try {
            // Créer un son basique avec Web Audio API
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            // Configuration selon le type de son
            switch (type) {
                case 'message': // Son pour nouveau message
                    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
                    oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
                    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
                    oscillator.start(audioContext.currentTime);
                    oscillator.stop(audioContext.currentTime + 0.3);
                    break;
                    
                case 'open': // Son pour ouverture du chat
                    oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
                    oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.1);
                    oscillator.frequency.setValueAtTime(1000, audioContext.currentTime + 0.2);
                    gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.4);
                    oscillator.start(audioContext.currentTime);
                    oscillator.stop(audioContext.currentTime + 0.4);
                    break;
                    
                case 'error': // Son pour erreur
                    oscillator.frequency.setValueAtTime(300, audioContext.currentTime);
                    oscillator.frequency.setValueAtTime(200, audioContext.currentTime + 0.1);
                    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
                    oscillator.start(audioContext.currentTime);
                    oscillator.stop(audioContext.currentTime + 0.5);
                    break;
            }
            
        } catch (error) {
            console.log('Son non disponible:', error);
        }
    }

    // === SYSTÈME DE PERSISTANCE DE SESSION ===
    
    // Récupérer les messages depuis le DOM
    getMessagesFromDOM() {
        const messages = [];
        const messageElements = this.elements.chatMessages?.querySelectorAll('.message');
        
        if (messageElements) {
            messageElements.forEach(element => {
                const isUser = element.classList.contains('user');
                const textElement = element.querySelector('.message-text');
                const timeElement = element.querySelector('.message-time');
                
                if (textElement) {
                    messages.push({
                        sender: isUser ? 'user' : 'bot',
                        content: textElement.textContent,
                        time: timeElement ? timeElement.textContent : '',
                        timestamp: Date.now()
                    });
                }
            });
        }
        
        return messages;
    }
    
    // Réinitialiser l'état de la conversation
    resetConversationState() {
        this.state.userName = '';
        this.state.userEmail = '';
        this.state.conversationId = null;
        this.state.messageCount = 0;
        this.state.lastMessageTime = null;
        this.state.isTyping = false;
        
        // Vider les champs du formulaire
        if (this.elements.userEmailInput) {
            this.elements.userEmailInput.value = '';
        }
        if (this.elements.userNameInput) {
            this.elements.userNameInput.value = '';
        }
        
        // Vider les messages
        if (this.elements.chatMessages) {
            this.elements.chatMessages.innerHTML = '';
        }
        
        console.log('État de conversation réinitialisé');
    }
    
    // Terminer la conversation
    endConversation() {
        // Nettoyer les cookies de session
        if (this.cookieManager) {
            this.cookieManager.clearSession();
        }
        
        // Réinitialiser l'état
        this.resetConversationState();
        
        // Retourner au formulaire de consentement
        this.returnToConsentForm();
        
        // Afficher le message de confirmation
        this.showEndConversationMessage();
        
        this.trackEvent('conversation_ended', {
            sessionId: this.state.sessionId,
            messageCount: this.state.messageCount
        });
        
        console.log('Conversation terminée et session nettoyée');
    }

    // Retourner au formulaire de consentement
    returnToConsentForm() {
        if (!this.elements.consentForm || !this.elements.chatInterface) return;
        
        // Masquer le bouton "Terminer la conversation"
        if (this.elements.endConversationBtn) {
            this.elements.endConversationBtn.style.display = 'none';
        }
        
        // Transition avec animation
        this.elements.chatInterface.style.display = 'none';
        this.elements.consentForm.style.display = 'flex';
        
        // Pré-remplir les champs avec les données conservées
        if (this.state.userName && this.elements.userNameInput) {
            this.elements.userNameInput.value = this.state.userName;
        }
        if (this.state.userEmail && this.elements.userEmailInput) {
            this.elements.userEmailInput.value = this.state.userEmail;
        }
        
        // Réinitialiser la validation du formulaire
        this.validateForm();
        
        console.log('Retour au formulaire de consentement avec données pré-remplies');
    }
    
    // Afficher un message de confirmation de fin de conversation
    showEndConversationMessage() {
        // Créer une notification temporaire
        const notification = document.createElement('div');
        notification.className = 'end-conversation-notification';
        notification.innerHTML = `
            <div class="notification-content">
                <div class="notification-icon">✓</div>
                <div class="notification-text">
                    <strong>Conversation terminée</strong><br>
                    <small>Vous pouvez commencer une nouvelle conversation quand vous le souhaitez.</small>
                </div>
            </div>
        `;
        
        // Ajouter les styles inline pour la notification
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #10b981, #059669);
            color: white;
            padding: 16px 20px;
            border-radius: 12px;
            box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
            z-index: 10001;
            animation: slideInRight 0.3s ease-out;
            max-width: 300px;
        `;
        
        // Ajouter au DOM
        document.body.appendChild(notification);
        
        // Supprimer après 4 secondes
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease-in';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 4000);
    }

    // Afficher un message de bienvenue pour utilisateur qui revient
    showReturningUserMessage() {
        console.log('🍪 Affichage des messages de bienvenue pour utilisateur qui revient');
        
        const welcomeMessages = [
            `Bonjour ${this.state.userName} ! 👋`,
            `Content de vous revoir ! Vous pouvez commencer une nouvelle conversation ou charger l'historique de nos conversations précédentes.`,
            `Vous pouvez continuer à me poser vos questions sur notre hôtel. 🏨`
        ];

        let messageIndex = 0;
        const showNextMessage = () => {
            if (messageIndex < welcomeMessages.length) {
                this.addMessage('bot', welcomeMessages[messageIndex]);
                messageIndex++;
                if (messageIndex < welcomeMessages.length) {
                    setTimeout(showNextMessage, 1500);
                } else {
                    // Après le dernier message, afficher le bouton d'historique
                    setTimeout(() => {
                        this.showHistoryLoadButton();
                    }, 1000);
                }
            }
        };

        showNextMessage();
    }

    // Afficher le bouton pour charger l'historique
    showHistoryLoadButton() {
        if (!this.elements.chatMessages) return;

        // Créer le conteneur du bouton d'historique
        const historyButtonContainer = document.createElement('div');
        historyButtonContainer.className = 'history-load-container';
        historyButtonContainer.style.cssText = `
            text-align: center;
            margin: 20px 0;
            padding: 15px;
        `;

        // Créer le bouton d'historique
        const historyButton = document.createElement('button');
        historyButton.className = 'history-load-button';
        historyButton.innerHTML = `
            <span class="history-icon">📜</span>
            <span class="history-text">Charger l'historique des conversations</span>
        `;
        
        historyButton.style.cssText = `
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            border-radius: 25px;
            padding: 12px 24px;
            font-size: 14px;
            font-weight: 500;
            cursor: pointer;
            transition: all 0.3s ease;
            box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
            display: flex;
            align-items: center;
            gap: 8px;
            margin: 0 auto;
        `;

        // Ajouter les effets hover
        historyButton.addEventListener('mouseenter', () => {
            historyButton.style.transform = 'translateY(-2px)';
            historyButton.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.4)';
        });

        historyButton.addEventListener('mouseleave', () => {
            historyButton.style.transform = 'translateY(0)';
            historyButton.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.3)';
        });

        // Ajouter l'événement de clic
        historyButton.addEventListener('click', () => {
            this.loadConversationHistory();
        });

        historyButtonContainer.appendChild(historyButton);
        this.elements.chatMessages.appendChild(historyButtonContainer);
        
        this.scrollToBottom();
        console.log('🍪 Bouton d\'historique affiché');
    }

    // Charger l'historique des conversations depuis la base de données
    async loadConversationHistory() {
        console.log('📚 Chargement de l\'historique depuis la base de données...');

        if (!this.state.userEmail) {
            console.log('📚 Pas d\'email utilisateur pour récupérer l\'historique');
            this.addMessage('bot', 'Impossible de récupérer l\'historique sans email utilisateur.');
            return;
        }

        // Supprimer le bouton d'historique
        const historyContainer = this.elements.chatMessages.querySelector('.history-load-container');
        if (historyContainer) {
            historyContainer.remove();
        }

        // Afficher un indicateur de chargement
        this.addMessage('system', '📚 Chargement de l\'historique des conversations...');

        try {
            // Appel AJAX pour récupérer l'historique depuis la base de données
            const ajaxUrl = this.config.ajaxUrl || (typeof hotelChatbotAjax !== 'undefined' ? hotelChatbotAjax.ajaxurl : '/wp-admin/admin-ajax.php');
            const nonce = this.config.nonce || (typeof hotelChatbotAjax !== 'undefined' ? hotelChatbotAjax.nonce : '');
            
            console.log('📚 URL AJAX:', ajaxUrl);
            console.log('📚 Nonce:', nonce);
            
            const response = await fetch(ajaxUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: new URLSearchParams({
                    action: 'get_conversation_history',
                    nonce: nonce,
                    user_email: this.state.userEmail,
                    exclude_current_session: this.state.sessionId || ''
                })
            });

            const data = await response.json();
            console.log('📚 Réponse de l\'historique:', data);

            if (!data.success) {
                console.log('📚 Erreur lors de la récupération:', data.data);
                this.addMessage('bot', 'Erreur lors de la récupération de l\'historique.');
                return;
            }

            const conversations = data.data.conversations || [];
            console.log('📚 Conversations trouvées:', conversations.length);

            if (conversations.length === 0) {
                this.addMessage('bot', 'Aucun historique de conversation trouvé.');
                return;
            }

            // Supprimer le message de chargement
            const loadingMessage = this.elements.chatMessages.lastElementChild;
            if (loadingMessage && loadingMessage.textContent.includes('Chargement de l\'historique')) {
                loadingMessage.remove();
            }

            // Ajouter un séparateur
            this.addMessage('system', '--- Historique des conversations précédentes ---');

            // Afficher chaque conversation avec ses messages
            conversations.forEach((conversation, convIndex) => {
                // Séparateur de conversation
                const conversationDate = new Date(conversation.created_at).toLocaleDateString('fr-FR');
                this.addMessage('system', `--- Conversation du ${conversationDate} ---`);

                // Afficher les messages de cette conversation
                if (conversation.messages && conversation.messages.length > 0) {
                    conversation.messages.forEach((message, msgIndex) => {
                        setTimeout(() => {
                            const messageElement = this.createMessageElement(
                                message.sender, 
                                message.content, 
                                false
                            );
                            this.elements.chatMessages.appendChild(messageElement);
                            this.scrollToBottom();
                        }, (convIndex * 100) + (msgIndex * 50));
                    });
                }
            });

            // Ajouter un séparateur de fin après tous les messages
            setTimeout(() => {
                this.addMessage('system', '--- Fin de l\'historique ---');
                this.addMessage('bot', 'Vous pouvez maintenant continuer la conversation ! 😊');
            }, conversations.length * 200 + 500);

        } catch (error) {
            console.error('📚 Erreur lors du chargement de l\'historique:', error);
            this.addMessage('bot', 'Erreur de connexion lors du chargement de l\'historique.');
        }
    }
    
    // Restaurer l'état de la session depuis localStorage
    restoreSession() {
        console.log('🍪 Tentative de restauration de session...');
        
        if (!this.cookieManager || !this.config.enableCookies) {
            console.log('🍪 Cookie manager non disponible ou cookies désactivés');
            return;
        }

        const sessionData = this.cookieManager.getSessionData();
        if (!sessionData) {
            console.log('🍪 Aucune session à restaurer');
            return;
        }

        console.log('🍪 Données de session trouvées:', sessionData);

        // Restaurer les données utilisateur
        if (sessionData.clientName) {
            this.state.userName = sessionData.clientName;
            if (this.elements.userNameInput) {
                this.elements.userNameInput.value = sessionData.clientName;
            }
        }

        if (sessionData.clientEmail) {
            this.state.userEmail = sessionData.clientEmail;
            if (this.elements.userEmailInput) {
                this.elements.userEmailInput.value = sessionData.clientEmail;
            }
        }

        if (sessionData.conversationId) {
            this.state.conversationId = sessionData.conversationId;
        }

        if (sessionData.sessionId) {
            this.state.sessionId = sessionData.sessionId;
        }

        // Si nous avons des données utilisateur valides, passer à l'interface de chat
        if (this.state.userName && this.state.userEmail) {
            console.log('🍪 Restauration de la session pour:', this.state.userName, this.state.userEmail);
            
            // Faire la transition vers l'interface de chat
            this.transitionToChat();
            
            // Restaurer les messages si disponibles
            if (sessionData.messages && sessionData.messages.length > 0) {
                console.log('🍪 Restauration de', sessionData.messages.length, 'messages');
                setTimeout(() => {
                    this.restoreMessages(sessionData.messages);
                }, 500);
            } else {
                // Si pas de messages, afficher le message de bienvenue
                setTimeout(() => {
                    this.showWelcomeMessage();
                }, 1000);
            }
        }

        this.trackEvent('session_restored', {
            sessionId: sessionData.sessionId,
            messageCount: sessionData.messages ? sessionData.messages.length : 0
        });
    }

    /**
     * Créer un élément de message
     */
    createMessageElement(sender, content, animate = true) {
        const messageDiv = document.createElement('div');
        
        if (sender === 'system') {
            // Messages système (séparateurs)
            messageDiv.className = 'message system-separator';
            messageDiv.innerHTML = `
                <div class="separator-line"></div>
                <div class="separator-text">${content}</div>
                <div class="separator-line"></div>
            `;
            messageDiv.style.cssText = `
                display: flex;
                align-items: center;
                margin: 20px 0;
                opacity: 0.7;
                font-style: italic;
                font-size: 12px;
                color: #666;
            `;
        } else {
            // Messages utilisateur et bot
            messageDiv.className = `message ${sender}-message`;
            
            const avatarContent = sender === 'bot' ? 
                (this.config.avatarUrl ? 
                    `<img src="${this.config.avatarUrl}" alt="Avatar" class="message-avatar-img" style="width: 32px; height: 32px; border-radius: 50%; object-fit: cover;">` :
                    `<div class="avatar-gradient">🏨</div>`
                ) : 
                `<div class="user-avatar">${this.state.userName ? this.state.userName.charAt(0).toUpperCase() : 'U'}</div>`;
            
            messageDiv.innerHTML = `
                <div class="message-avatar">
                    ${avatarContent}
                </div>
                <div class="message-content">
                    <div class="message-text">${content}</div>
                    <div class="message-time">${new Date().toLocaleTimeString('fr-FR', {hour: '2-digit', minute: '2-digit'})}</div>
                </div>
            `;
        }
        
        // Animation d'apparition si demandée
        if (animate) {
            messageDiv.style.opacity = '0';
            messageDiv.style.transform = 'translateY(10px)';
            setTimeout(() => {
                messageDiv.style.transition = 'all 0.3s ease';
                messageDiv.style.opacity = '1';
                messageDiv.style.transform = 'translateY(0)';
            }, 50);
        }
        
        return messageDiv;
    }

    /**
     * Restaurer les messages dans l'interface
     */
    restoreMessages(messages) {
        if (!this.elements.chatMessages || !messages || messages.length === 0) {
            console.log('🍪 Pas de messages à restaurer');
            return;
        }

        console.log('🍪 Restauration de', messages.length, 'messages');

        // Vider les messages existants
        this.elements.chatMessages.innerHTML = '';

        // Filtrer les messages valides (inclure les messages système)
        const validMessages = messages.filter(message => {
            const isValid = message && 
                   message.content && 
                   typeof message.content === 'string' && 
                   message.content.trim().length > 0 &&
                   message.sender && 
                   (message.sender === 'user' || message.sender === 'bot' || message.sender === 'system');
            
            console.log('🍪 Validation message:', message, 'Valide:', isValid);
            return isValid;
        });

        console.log('🍪 Messages valides à restaurer:', validMessages.length);

        if (validMessages.length === 0) {
            console.log('🍪 Aucun message valide à restaurer');
            return;
        }

        // Restaurer chaque message valide avec un délai pour l'animation
        validMessages.forEach((message, index) => {
            setTimeout(() => {
                console.log(`🍪 Restauration message ${index + 1}:`, message.sender, message.content.substring(0, 50));
                
                // Créer et ajouter l'élément de message
                const messageElement = this.createMessageElement(message.sender, message.content, false);
                this.elements.chatMessages.appendChild(messageElement);
                
                console.log(`🍪 Message ajouté au DOM. Total éléments dans chatMessages:`, this.elements.chatMessages.children.length);
                
                // Mettre à jour le compteur de messages
                if (index === validMessages.length - 1) {
                    this.state.messageCount = validMessages.length;
                    this.scrollToBottom();
                    
                    // Vérification finale du DOM
                    setTimeout(() => {
                        console.log(`🍪 VÉRIFICATION FINALE: ${this.elements.chatMessages.children.length} éléments dans le DOM`);
                        Array.from(this.elements.chatMessages.children).forEach((child, i) => {
                            console.log(`🍪 Élément ${i + 1}:`, child.className, child.textContent.substring(0, 50));
                        });
                    }, 100);
                }
            }, index * 50); // 50ms entre chaque message
        });

        console.log('🍪 Messages restaurés avec succès');
    }

    /**
     * Sauvegarder les données de session
     */
    saveSessionData() {
        console.log('🍪 Tentative de sauvegarde de session...');
        
        if (!this.cookieManager || !this.config.enableCookies) {
            console.log('🍪 Sauvegarde impossible - Cookie manager ou cookies désactivés');
            return;
        }

        // Ne sauvegarder que si nous avons des données utilisateur
        if (!this.state.userName || !this.state.userEmail) {
            console.log('🍪 Pas de données utilisateur à sauvegarder');
            return;
        }

        // Générer un session_id si nécessaire
        if (!this.state.sessionId) {
            this.state.sessionId = this.cookieManager.generateSessionId();
        }

        const sessionData = {
            sessionId: this.state.sessionId,
            clientName: this.state.userName,
            clientEmail: this.state.userEmail,
            conversationId: this.state.conversationId,
            messages: this.getMessagesForStorage(),
            language: this.state.language
        };

        console.log('🍪 Données à sauvegarder:', sessionData);
        const success = this.cookieManager.saveSessionData(sessionData);
        if (success) {
            console.log('🍪 Session sauvegardée avec succès');
        } else {
            console.error('🍪 Échec de la sauvegarde de session');
        }
    }

    /**
     * Sauvegarder l'historique des conversations
     */
    saveConversationHistory() {
        if (!this.cookieManager || !this.config.enableCookies) {
            return;
        }

        const messages = this.getMessagesForStorage();
        this.cookieManager.saveConversationHistory(messages);
    }

    /**
     * Récupérer les messages pour le stockage
     */
    getMessagesForStorage() {
        if (!this.elements.chatMessages) {
            console.log('🍪 Pas d\'élément chatMessages pour récupérer les messages');
            return [];
        }

        // Récupérer tous les éléments enfants directs du conteneur de messages
        const messageElements = Array.from(this.elements.chatMessages.children);
        
        console.log(`🍪 ${messageElements.length} éléments trouvés dans chatMessages`);
        
        const messages = [];

        messageElements.forEach((element, index) => {
            console.log(`🍪 Analyse élément ${index + 1}:`, element.className, element.textContent.substring(0, 50));
            
            // Ignorer les messages système déjà présents
            if (element.classList.contains('system-separator')) {
                console.log(`🍪 Ignoré: séparateur système`);
                return;
            }
            
            // Déterminer si c'est un message utilisateur ou bot
            const isUser = element.classList.contains('user') || 
                          element.classList.contains('user-message') ||
                          element.querySelector('.user-avatar') !== null;
            
            const isBot = element.classList.contains('bot') || 
                         element.classList.contains('bot-message') ||
                         element.querySelector('.bot-avatar') !== null;
            
            // Récupérer le contenu du message
            let content = '';
            
            // Essayer de trouver le contenu dans différents éléments
            const contentElement = element.querySelector('.message-content') || 
                                  element.querySelector('.message-text') ||
                                  element.querySelector('p') ||
                                  element;
            
            if (contentElement) {
                content = contentElement.textContent.trim();
            }
            
            // Nettoyer le contenu (enlever les timestamps, avatars, etc.)
            content = content.replace(/^\d{2}:\d{2}/, '').trim(); // Enlever timestamp au début
            content = content.replace(/\d{2}:\d{2}$/, '').trim(); // Enlever timestamp à la fin
            content = content.replace(/Avatar du chatbot/g, '').trim(); // Enlever texte avatar
            content = content.replace(/\s+/g, ' ').trim(); // Normaliser les espaces
            
            if (content && content.length > 0) {
                const sender = isUser ? 'user' : 'bot';
                const messageData = {
                    content: content,
                    sender: sender,
                    timestamp: Date.now() - (messageElements.length - index) * 1000
                };
                messages.push(messageData);
                console.log(`🍪 Message sauvegardé:`, messageData);
            } else {
                console.log(`🍪 Message ignoré: contenu vide`);
            }
        });

        console.log(`🍪 Total messages sauvegardés: ${messages.length}`);
        return messages;
    }

    /**
     * Nettoyer la session (déconnexion)
     */
    clearSession() {
        if (this.cookieManager) {
            this.cookieManager.clearSession();
        }

        // Réinitialiser l'état
        this.state.userName = '';
        this.state.userEmail = '';
        this.state.conversationId = null;
        this.state.sessionId = null;

        // Vider les champs
        if (this.elements.userNameInput) this.elements.userNameInput.value = '';
        if (this.elements.userEmailInput) this.elements.userEmailInput.value = '';
        if (this.elements.chatMessages) this.elements.chatMessages.innerHTML = '';

        console.log('🍪 Session nettoyée');
    }

    /**
     * Préparer la session pour une nouvelle conversation (conserver messages + nom/email)
     */
    clearConversationData() {
        console.log('🍪 Préparation pour nouvelle conversation...');
        
        if (this.cookieManager && this.config.enableCookies) {
            // Récupérer les données actuelles
            const currentData = this.cookieManager.getSessionData();
            
            if (currentData && currentData.clientName && currentData.clientEmail) {
                // Récupérer les messages actuels depuis l'interface
                const currentMessages = this.getMessagesForStorage();
                
                // Ajouter un message de séparation pour marquer la fin de cette conversation
                const separatorMessage = {
                    content: "--- Conversation terminée ---",
                    sender: 'system',
                    timestamp: Date.now()
                };
                
                // Conserver tous les messages + infos utilisateur
                const continuousSessionData = {
                    sessionId: this.cookieManager.generateSessionId(), // Nouveau session ID
                    clientName: currentData.clientName,
                    clientEmail: currentData.clientEmail,
                    messages: [...currentMessages, separatorMessage], // Conserver les messages + séparateur
                    conversationId: null, // Supprimer l'ID de conversation pour en créer une nouvelle
                    language: currentData.language || 'fr'
                };
                
                // Sauvegarder les données avec historique
                const success = this.cookieManager.saveSessionData(continuousSessionData);
                if (success) {
                    console.log('🍪 Données utilisateur et historique conservés');
                } else {
                    console.error('🍪 Échec de la sauvegarde des données avec historique');
                }
            }
        }

        // Nettoyer l'interface des messages (temporairement)
        if (this.elements.chatMessages) {
            this.elements.chatMessages.innerHTML = '';
        }

        // Réinitialiser seulement l'ID de conversation pour en créer une nouvelle
        this.state.conversationId = null;
        
        console.log('🍪 Session préparée pour nouvelle conversation avec historique conservé');
    }
}

// Fonctionnalité de navigation pour le carousel de suggestions
class SuggestionsCarousel {
    constructor() {
        this.currentIndex = 0;
        this.itemsPerView = 3; // Nombre de suggestions visibles à la fois
        this.init();
    }
    
    init() {
        this.container = document.getElementById('secondary-suggestions');
        this.leftBtn = document.getElementById('suggestions-nav-left');
        this.rightBtn = document.getElementById('suggestions-nav-right');
        
        if (!this.container || !this.leftBtn || !this.rightBtn) {
            return; // Éléments non trouvés, sortir
        }
        
        this.items = this.container.children;
        this.totalItems = this.items.length;
        this.maxIndex = Math.max(0, this.totalItems - this.itemsPerView);
        
        this.setupEventListeners();
        this.updateNavigation();
        this.updateItemsPerView();
        
        // Mise à jour responsive
        window.addEventListener('resize', () => this.updateItemsPerView());
    }
    
    setupEventListeners() {
        this.leftBtn.addEventListener('click', () => this.navigateLeft());
        this.rightBtn.addEventListener('click', () => this.navigateRight());
        
        // Support du clavier
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft' && this.isCarouselFocused()) {
                e.preventDefault();
                this.navigateLeft();
            } else if (e.key === 'ArrowRight' && this.isCarouselFocused()) {
                e.preventDefault();
                this.navigateRight();
            }
        });
    }
    
    updateItemsPerView() {
        const containerWidth = this.container.parentElement.offsetWidth;
        if (containerWidth < 480) {
            this.itemsPerView = 2;
        } else if (containerWidth < 768) {
            this.itemsPerView = 3;
        } else {
            this.itemsPerView = 4;
        }
        
        this.maxIndex = Math.max(0, this.totalItems - this.itemsPerView);
        this.currentIndex = Math.min(this.currentIndex, this.maxIndex);
        this.updateCarousel();
    }
    
    navigateLeft() {
        if (this.currentIndex > 0) {
            this.currentIndex--;
            this.updateCarousel();
        }
    }
    
    navigateRight() {
        if (this.currentIndex < this.maxIndex) {
            this.currentIndex++;
            this.updateCarousel();
        }
    }
    
    updateCarousel() {
        const itemWidth = this.items[0] ? this.items[0].offsetWidth + 8 : 128; // 8px = gap
        const translateX = -(this.currentIndex * itemWidth);
        
        this.container.style.transform = `translateX(${translateX}px)`;
        this.updateNavigation();
    }
    
    updateNavigation() {
        // Désactiver le bouton gauche si on est au début
        this.leftBtn.disabled = this.currentIndex === 0;
        
        // Désactiver le bouton droit si on est à la fin
        this.rightBtn.disabled = this.currentIndex >= this.maxIndex;
        
        // Ajouter des classes pour le style
        this.leftBtn.classList.toggle('disabled', this.currentIndex === 0);
        this.rightBtn.classList.toggle('disabled', this.currentIndex >= this.maxIndex);
    }
    
    isCarouselFocused() {
        const activeElement = document.activeElement;
        return activeElement && (
            activeElement === this.leftBtn ||
            activeElement === this.rightBtn ||
            activeElement.closest('.suggestions-carousel')
        );
    }
    
    // Méthode pour ajouter de nouvelles suggestions dynamiquement
    addSuggestion(icon, text, question, category) {
        const button = document.createElement('button');
        button.className = 'suggestion-btn';
        button.setAttribute('data-question', question);
        button.setAttribute('data-category', category);
        button.innerHTML = `
            <span class="suggestion-icon">${icon}</span>
            <span class="suggestion-text">${text}</span>
        `;
        
        this.container.appendChild(button);
        this.totalItems = this.container.children.length;
        this.maxIndex = Math.max(0, this.totalItems - this.itemsPerView);
        this.updateNavigation();
        
        return button;
    }
    
    // Méthode pour réinitialiser la position
    reset() {
        this.currentIndex = 0;
        this.updateCarousel();
    }
}

// Initialisation automatique du chatbot
document.addEventListener('DOMContentLoaded', function() {
    window.hotelChatbot = new HotelChatbotClient();
    
    // Initialiser le carousel de suggestions après un délai pour s'assurer que le DOM est prêt
    setTimeout(() => {
        window.suggestionsCarousel = new SuggestionsCarousel();
    }, 500);
});
