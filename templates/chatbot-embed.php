<?php
if ( ! function_exists( 'esc_attr' ) ) {
	require_once( dirname( __FILE__, 4 ) . '/wp-load.php' );
}
?>

<!-- Bouton flottant avec avatar professionnel -->
<div id="chatbot-floating-btn" class="chatbot-floating-btn" title="Besoin d'aide ? Cliquez pour discuter !">
    <div class="avatar-container">
        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" class="avatar-image" style="background: transparent;">
            <rect width="24" height="24" fill="transparent"/>
            <path d="M12 15C14.2091 15 16 16.7909 16 19H8C8 16.7909 9.79086 15 12 15Z" fill="#ffffff"></path>
            <circle cx="12" cy="10" r="3" fill="#ffffff"></circle>
        </svg>
    </div>
    <div class="status-indicator online"></div>
</div>

<!-- Container principal du chatbot -->
<div id="chatbot-container" class="chatbot-container">
    <!-- Header amélioré -->
    <style>
        /* Ultimate inline enforcement: keep logo and title strictly on one line */
        #chatbot-container .chatbot-header #logo-title-row {
            display: flex !important;
            flex-direction: row !important;
            align-items: center !important;
            justify-content: flex-start !important;
            gap: 8px !important;
            white-space: nowrap !important;
            flex-wrap: nowrap !important;
        }
        #chatbot-container .chatbot-header #logo-title-row > * {
            flex: 0 0 auto !important;
            display: inline-flex !important;
            align-items: center !important;
        }
        #chatbot-container .chatbot-header #logo-title-row .hotel-chatbot-logo {
            width: 20px !important;
            height: 20px !important;
            margin-right: 6px !important;
            object-fit: contain !important;
        }
        #chatbot-container .chatbot-header #logo-title-row .hotel-name {
            display: inline-block !important;
            white-space: nowrap !important;
            overflow: hidden !important;
            text-overflow: ellipsis !important;
        }
    </style>
    <div class="chatbot-header">
        <div class="header-left">
            <div class="hotel-branding" id="chatbot-header-branding" style="display: flex; flex-direction: column; align-items: flex-start;">
                <!-- Logo et titre sur la même ligne horizontale -->
                <div id="logo-title-row" class="logo-title-row" style="display: flex; flex-direction: row; align-items: center; justify-content: flex-start; flex-wrap: nowrap; gap: 8px; margin-bottom: 4px;">
                    <?php 
                    $logo_url = get_option('hotel_chatbot_logo_url', '');
                    $chat_title = get_option('hotel_chatbot_chat_title', 'Assistant Hôtel');
                    
                    // Valeurs fixes : position à gauche, taille légèrement plus grande (24px)
                    $logo_size_px = '24px';
                    
                    // Afficher le logo à gauche du nom (position fixe)
                    if (!empty($logo_url)): ?>
                        <img src="<?php echo esc_url($logo_url); ?>" 
                             alt="Logo" 
                             class="hotel-chatbot-logo" 
                             style="width: <?php echo $logo_size_px; ?>; height: <?php echo $logo_size_px; ?>; border-radius: 4px; object-fit: contain; margin-right: 6px; flex-shrink: 0;" />
                    <?php endif; ?>
                    <span class="hotel-name" style="display: inline-block; white-space: nowrap; font-size: 16px; font-weight: 600; color: white !important; -webkit-text-fill-color: white !important; text-shadow: 0 1px 2px rgba(0,0,0,0.25) !important; -webkit-text-stroke: 0 !important; background-clip: initial !important; -webkit-background-clip: initial !important; mix-blend-mode: normal !important;"><?php echo esc_html($chat_title); ?></span>
                </div>
                
                <!-- Statut en ligne en bas, aligné avec le titre -->
                <div class="status-line" style="display: flex; align-items: center;">
                    <div class="online-indicator" style="width: 8px; height: 8px; background: #10b981; border-radius: 50%; margin-right: 6px;"></div>
                    <span class="status-text" style="font-size: 12px; color: rgba(255,255,255,0.8);">En ligne • Répond immédiatement</span>
                </div>
            </div>
        </div>
        <div class="header-actions">
            <button id="close-chatbot" class="close-btn" title="Fermer le chatbot">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor">
                    <path d="M14.53 4.53a.75.75 0 0 0-1.06-1.06L9 7.94 4.53 3.47a.75.75 0 0 0-1.06 1.06L7.94 9l-4.47 4.53a.75.75 0 1 0 1.06 1.06L9 10.06l4.53 4.47a.75.75 0 1 0 1.06-1.06L10.06 9l4.47-4.53Z"/>
                </svg>
            </button>
            <button id="end-conversation" class="end-conversation-btn" title="Terminer la conversation" style="display: none;">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"/>
                    <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z"/>
                </svg>
            </button>
        </div>
    </div>

    <!-- Étape 1: Formulaire de consentement amélioré -->
    <div id="consent-form" class="consent-form">
        <div class="consent-content">
            <div class="welcome-message">
                <div class="avatar-container">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" class="avatar">
                        <circle cx="12" cy="12" r="10" fill="url(#welcomeGradient)"></circle>
                        <path d="M12 15C14.2091 15 16 16.7909 16 19H8C8 16.7909 9.79086 15 12 15Z" fill="#ffffff"></path>
                        <circle cx="12" cy="10" r="3" fill="#ffffff"></circle>
                    </svg>
                    <defs>
                        <linearGradient id="welcomeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" style="stop-color:#3b82f6;stop-opacity:1" />
                            <stop offset="100%" style="stop-color:#1d4ed8;stop-opacity:1" />
                        </linearGradient>
                    </defs>
                </div>
                <div class="message-content">
                    <h3>👋 Bonjour et bienvenue !</h3>
                    <p>Je suis votre assistant virtuel spécialisé dans les <strong>réservations hôtelières</strong>. Je suis là pour vous aider à trouver la chambre parfaite et répondre à toutes vos questions.</p>
                    <div class="features-preview">
                        <span class="feature">🏨 Disponibilités</span>
                        <span class="feature">💰 Tarifs</span>
                        <span class="feature">📅 Réservations</span>
                    </div>
                </div>
            </div>

            <div class="consent-section">
                <div class="privacy-notice">
                    <h4>🔒 Protection de vos données</h4>
                    <p>En démarrant cette conversation, vous acceptez notre <a href="#" class="privacy-link">politique de confidentialité</a> et le traitement de vos données personnelles pour vous offrir le meilleur service.</p>
                </div>

                <div class="form-group">
                    <label for="user-email">📧 Votre adresse email *</label>
                    <input type="email" id="user-email" name="user-email" placeholder="Ex: jean.dupont@email.com" required />
                    <small class="input-help">Votre email nous permet de retrouver vos conversations précédentes</small>
                </div>
                
                <div class="form-group">
                    <label for="user-name">👤 Votre prénom (optionnel)</label>
                    <input type="text" id="user-name" name="user-name" placeholder="Ex: Jean" />
                    <small class="input-help">Pour personnaliser nos échanges</small>
                </div>

                <div class="checkbox-group">
                    <label class="checkbox-label">
                        <input type="checkbox" id="promotional-consent" name="promotional-consent" />
                        <span class="checkmark"></span>
                        <span class="checkbox-text">
                            📧 J'aimerais recevoir des offres spéciales et promotions par email
                            <small>(Optionnel - vous pouvez vous désabonner à tout moment)</small>
                        </span>
                    </label>
                </div>

                <div class="form-actions">
                    <button id="start-conversation" class="start-btn" disabled>
                        <span class="btn-text">Commencer la conversation</span>
                        <svg class="btn-icon" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M8 12l-4-4h8l-4 4z"/>
                        </svg>
                    </button>
                </div>

                <div class="gdpr-footer">
                    <p>🛡️ <a href="#" class="gdpr-link">Gérer mes données personnelles</a> • Conforme RGPD</p>
                </div>
            </div>
        </div>
    </div>

    <!-- Étape 2: Interface de chat améliorée -->
    <div id="chat-interface" class="chat-interface" style="display: none;">
        <!-- Zone des messages -->
        <div class="chat-messages" id="chat-messages">
            <!-- Les messages seront ajoutés ici dynamiquement -->
        </div>

        <!-- Suggestions intelligentes avec navigation -->
        <div class="smart-suggestions">
            <div class="suggestions-header">
                <span class="header-text">💡 Questions fréquentes</span>
                <small class="header-subtitle">Cliquez pour une réponse rapide</small>
            </div>
            
            <!-- Suggestions prioritaires -->
            <div class="priority-suggestions">
                <button class="suggestion-btn priority" data-question="Avez-vous des chambres disponibles pour ce soir ?" data-category="availability">
                    <span class="suggestion-icon">🏨</span>
                    <span class="suggestion-text">Disponibilités</span>
                </button>
                <button class="suggestion-btn priority" data-question="Quels sont vos tarifs actuels ?" data-category="pricing">
                    <span class="suggestion-icon">💰</span>
                    <span class="suggestion-text">Voir les tarifs</span>
                </button>
            </div>
            
            <!-- Suggestions secondaires avec navigation -->
            <div class="suggestions-carousel">
                <button class="nav-arrow nav-left" id="suggestions-nav-left" title="Suggestions précédentes">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                        <path d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0z"/>
                    </svg>
                </button>
                
                <div class="suggestions-container">
                    <div class="secondary-suggestions" id="secondary-suggestions">
                        <button class="suggestion-btn" data-question="À quelle heure est le check-in et check-out ?" data-category="info">
                            <span class="suggestion-icon">⏰</span>
                            <span class="suggestion-text">Horaires</span>
                        </button>
                        <button class="suggestion-btn" data-question="Proposez-vous le petit-déjeuner ?" data-category="services">
                            <span class="suggestion-icon">🍳</span>
                            <span class="suggestion-text">Petit-déjeuner</span>
                        </button>
                        <button class="suggestion-btn" data-question="Y a-t-il un parking disponible ?" data-category="services">
                            <span class="suggestion-icon">🚗</span>
                            <span class="suggestion-text">Parking</span>
                        </button>
                        <button class="suggestion-btn" data-question="Acceptez-vous les animaux de compagnie ?" data-category="policies">
                            <span class="suggestion-icon">🐕</span>
                            <span class="suggestion-text">Animaux</span>
                        </button>
                        <button class="suggestion-btn" data-question="Avez-vous le WiFi gratuit ?" data-category="services">
                            <span class="suggestion-icon">📶</span>
                            <span class="suggestion-text">WiFi</span>
                        </button>
                        <button class="suggestion-btn" data-question="Comment puis-je modifier ou annuler ma réservation ?" data-category="booking">
                            <span class="suggestion-icon">📝</span>
                            <span class="suggestion-text">Gérer réservation</span>
                        </button>
                        <!-- Suggestions supplémentaires -->
                        <button class="suggestion-btn" data-question="Quels sont vos services de spa et bien-être ?" data-category="services">
                            <span class="suggestion-icon">🧘</span>
                            <span class="suggestion-text">Spa & Bien-être</span>
                        </button>
                        <button class="suggestion-btn" data-question="Avez-vous un service de navette aéroport ?" data-category="transport">
                            <span class="suggestion-icon">✈️</span>
                            <span class="suggestion-text">Navette aéroport</span>
                        </button>
                        <button class="suggestion-btn" data-question="Proposez-vous des activités touristiques ?" data-category="activities">
                            <span class="suggestion-icon">🎯</span>
                            <span class="suggestion-text">Activités</span>
                        </button>
                        <button class="suggestion-btn" data-question="Comment contacter la réception ?" data-category="contact">
                            <span class="suggestion-icon">📞</span>
                            <span class="suggestion-text">Contact</span>
                        </button>
                    </div>
                </div>
                
                <button class="nav-arrow nav-right" id="suggestions-nav-right" title="Suggestions suivantes">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                        <path d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z"/>
                    </svg>
                </button>
            </div>
        </div>

        <!-- Zone de saisie améliorée -->
        <div class="chat-input-area">
            <div class="input-container">
                <div class="typing-indicator" id="typing-indicator" style="display: none;">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
                <input type="text" id="chat-input" placeholder="Tapez votre question ici..." autocomplete="off" />
                <button id="send-message" class="send-btn" title="Envoyer le message">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z"/>
                    </svg>
                </button>
            </div>
            <div class="input-help">
                <small>💬 Posez-moi toute question sur les réservations, tarifs, services...</small>
            </div>
        </div>
    </div>

    <!-- Footer professionnel -->
    <div class="chatbot-footer">
        <div class="footer-content">
            <span class="powered-by">Propulsé par <strong><?php echo esc_html(get_option('hotel_chatbot_chat_title', 'Assistant Hôtel')); ?></strong></span>
            <div class="footer-links">
                <a href="#" class="footer-link">Aide</a>
                <a href="#" class="footer-link">Confidentialité</a>
            </div>
        </div>
    </div>
</div>
