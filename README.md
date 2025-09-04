# hotel-chatbot-plugin

Plugin de chatbot intelligent multilingue pour réservations hôtelières avec interface d'administration complète.

## Fonctionnalités

### Intelligence Artificielle
- **ChatGPT 3.5 Turbo** intégré pour réponses intelligentes
- **19 langues supportées** : FR, EN, ES, AR, DE, IT, PT, RU, ZH, JA, KO, NL, TR, PL, SV, DA, NO, FI, HI + Darija
- **Détection automatique de langue** par mots-clés et scripts
- **Réponses personnalisées** avec prénom du client
- **Fallback intelligent** si API indisponible

### Interface Utilisateur
- **Widget flottant moderne** avec animations
- **Design responsive** mobile/desktop
- **21 couleurs personnalisables** via interface admin
- **Avatar et logo personnalisables**
- **Suggestions FAQ intelligentes**
- **Persistance des conversations** (cookies sécurisés)

### Administration WordPress
- **Dashboard complet** avec statistiques
- **Gestion des conversations** en temps réel
- **Réponses admin** directes aux clients
- **Interface de personnalisation** avancée
- **Sauvegarde par sections** indépendantes
- **Logs et analytics** intégrés

### Multilingue Universel
- **Support complet** de toutes les langues mondiales
- **Prompts spécialisés** par langue et culture
- **Détection automatique** par analyse linguistique
- **Réponses culturellement adaptées**

## Installation

### Prérequis
- WordPress 5.0+
- PHP 7.4+
- MySQL 5.7+
- Clé API OpenAI (optionnelle)

### Installation Standard
1. Téléchargez le plugin
2. Uploadez dans `/wp-content/plugins/hotel-chatbot-plugin/`
3. Activez le plugin dans WordPress Admin
4. Configurez via **Hotel Chatbot** dans le menu admin

### Configuration IA (Super Admin)
Pour activer ChatGPT, modifiez directement dans `hotel-chatbot.php` :
```php
// Ligne ~142
'hotel_chatbot_openai_api_key' => 'VOTRE_CLE_API_ICI'

// Ligne ~143  
'hotel_chatbot_enable_ai' => '1'

// Ligne ~144
'hotel_chatbot_default_language' => 'fr'
```

## Utilisation

### Shortcode
```php
[hotel_chatbot]
```

### Intégration PHP
```php
do_shortcode('[hotel_chatbot]');
```

### Configuration Admin
1. **Couleurs** : Personnalisez les 21 couleurs du chatbot
2. **Apparence** : Avatar, position, nom du chatbot
3. **Messages** : Personnalisez les messages de bienvenue
4. **Comportement** : Cookies, persistance, performance

## Fonctionnalités Avancées

### Persistance des Conversations
- Cookies sécurisés (7-90 jours configurables)
- Restauration automatique des sessions
- Historique complet des conversations
- Continuité multi-sessions

### Interface Admin
- **Dashboard** : Statistiques temps réel
- **Conversations** : Historique complet avec recherche
- **Réponses Admin** : Communication directe avec clients
- **Personnalisation** : Interface complète de design

### Sécurité
- Validation CSRF avec nonces WordPress
- Sanitisation complète des données
- Protection contre injections SQL
- Cookies sécurisés (SameSite=Lax)

## Structure du Plugin

```
hotel-chatbot-plugin/
├── hotel-chatbot.php          # Fichier principal
├── includes/
│   ├── admin-menu.php         # Interface d'administration
│   ├── admin-analytics.php    # Analytics et logs
│   ├── admin-logs.php         # Gestion des logs
│   └── admin-settings.php     # Paramètres avancés
├── assets/
│   ├── css/
│   │   ├── admin-styles.css   # Styles admin
│   │   └── chatbot-client.css # Styles client
│   └── js/
│       ├── admin-colors.js    # Gestion couleurs admin
│       ├── chatbot-client.js  # Client principal
│       └── chatbot-client-cookies.js # Gestion cookies
└── templates/
    └── chatbot-embed.php      # Template du widget
```

## Personnalisation

### Couleurs Personnalisables
- En-tête du chatbot
- Bouton flottant
- Messages utilisateur/assistant
- Zone de saisie
- Boutons et liens
- Arrière-plans
- Et 15 autres éléments...

### Messages Multilingues
Personnalisez les messages de bienvenue pour chaque langue supportée via l'interface admin.

### Intégration Thème
Le plugin s'intègre automatiquement avec tous les thèmes WordPress via shortcode ou hooks.

## Support

### Logs de Debug
Activez les logs dans l'interface admin pour diagnostiquer les problèmes.

### Base de Données
Le plugin crée automatiquement :
- `hotel_chatbot_conversations` : Conversations clients
- `hotel_chatbot_messages` : Messages individuels

### API OpenAI
- Modèle : GPT-3.5-turbo exclusivement
- Timeout : 45 secondes
- Max tokens : 500
- Fallback automatique si API indisponible

## Analytics

### Métriques Disponibles
- Conversations totales
- Messages par jour/semaine/mois
- Langues les plus utilisées
- Taux de réponse IA vs fallback
- Performance des réponses

## Mises à Jour

### Version Actuelle : 2.8.2

### Changelog
- **2.8.2** : Persistance cookies + interface admin améliorée
- **2.8.1** : Support 19 langues + détection universelle
- **2.8.0** : ChatGPT 3.5 + personnalisation couleurs
- **2.7.x** : Interface admin complète + analytics

## Contribution

1. Fork le projet
2. Créez une branche feature (`git checkout -b feature/nouvelle-fonctionnalite`)
3. Committez vos changements (`git commit -am 'Ajout nouvelle fonctionnalité'`)
4. Push vers la branche (`git push origin feature/nouvelle-fonctionnalite`)
5. Créez une Pull Request

## Licence

Ce plugin est distribué sous licence GPL v2 ou ultérieure.

## Tags

`wordpress` `chatbot` `hotel` `reservation` `multilingual` `chatgpt` `ai` `customer-service` `responsive` `admin-interface`

---
 
**Développé avec ❤️ pour l'industrie hôtelière**
