# 🤝 Guide de Contribution

Merci de votre intérêt pour contribuer au **Hotel Chatbot Plugin** ! Ce guide vous aidera à contribuer efficacement au projet.

## 🚀 Démarrage Rapide

### Prérequis
- WordPress 5.0+
- PHP 7.4+
- Git
- Environnement de développement local (Local by Flywheel, XAMPP, etc.)

### Installation Développement
```bash
# Cloner le repository
git clone https://github.com/jawadalla2001/hotel-chatbot-plugin.git

# Aller dans le dossier
cd hotel-chatbot-plugin

# Copier dans WordPress
cp -r . /path/to/wordpress/wp-content/plugins/hotel-chatbot-plugin/
```

## 📋 Types de Contributions

### 🐛 Signalement de Bugs
- Utilisez les **Issues GitHub** avec le label `bug`
- Décrivez le problème en détail
- Incluez les étapes de reproduction
- Mentionnez votre environnement (WordPress, PHP, navigateur)

### ✨ Nouvelles Fonctionnalités
- Créez une **Issue** avec le label `enhancement`
- Décrivez la fonctionnalité souhaitée
- Expliquez le cas d'usage
- Discutez de l'implémentation avant de coder

### 📝 Documentation
- Améliorations du README
- Commentaires dans le code
- Guides d'utilisation
- Traductions

## 🔧 Processus de Développement

### 1. Fork et Branch
```bash
# Fork le projet sur GitHub
# Puis cloner votre fork
git clone https://github.com/VOTRE-USERNAME/hotel-chatbot-plugin.git

# Créer une branche feature
git checkout -b feature/nom-de-votre-feature
```

### 2. Développement
- Suivez les **standards WordPress** de codage
- Utilisez les **hooks et filtres** WordPress appropriés
- Testez sur différentes versions de WordPress
- Documentez votre code

### 3. Tests
- Testez votre code sur WordPress 5.0+
- Vérifiez la compatibilité mobile
- Testez les fonctionnalités multilingues
- Validez l'interface admin

### 4. Commit et Push
```bash
# Commits atomiques avec messages clairs
git add .
git commit -m "feat: ajout fonctionnalité X pour améliorer Y"

# Push vers votre fork
git push origin feature/nom-de-votre-feature
```

### 5. Pull Request
- Créez une **Pull Request** détaillée
- Décrivez les changements effectués
- Référencez les issues liées
- Ajoutez des captures d'écran si pertinent

## 📏 Standards de Code

### PHP
```php
<?php
/**
 * Description de la fonction
 * 
 * @param string $param Description du paramètre
 * @return bool Description du retour
 */
function hotel_chatbot_ma_fonction($param) {
    // Code ici
    return true;
}
```

### JavaScript
```javascript
/**
 * Description de la fonction
 * @param {string} param - Description du paramètre
 * @returns {boolean} Description du retour
 */
function maFonction(param) {
    // Code ici
    return true;
}
```

### CSS
```css
/* Commentaire descriptif */
.hotel-chatbot-element {
    /* Propriétés organisées logiquement */
    display: flex;
    flex-direction: column;
    
    /* Couleurs via variables CSS */
    background-color: var(--primary-color);
    color: var(--text-color);
}
```

## 🏗️ Architecture du Plugin

### Structure des Fichiers
```
hotel-chatbot-plugin/
├── hotel-chatbot.php          # Fichier principal
├── includes/                  # Logique métier
│   ├── admin-menu.php        # Interface admin
│   ├── admin-analytics.php   # Analytics
│   └── admin-logs.php        # Logs
├── assets/                   # Ressources statiques
│   ├── css/                 # Styles
│   └── js/                  # Scripts
├── templates/               # Templates PHP
└── languages/              # Traductions
```

### Hooks WordPress Utilisés
- `wp_enqueue_scripts` : Chargement des assets
- `admin_enqueue_scripts` : Assets admin
- `wp_ajax_*` : Handlers AJAX
- `wp_head` / `wp_footer` : Injection de styles/scripts

## 🎨 Guidelines UI/UX

### Design Principles
- **Mobile First** : Responsive design prioritaire
- **Accessibilité** : Support des lecteurs d'écran
- **Performance** : Chargement optimisé des ressources
- **Cohérence** : Design uniforme avec WordPress

### Couleurs et Styles
- Utilisez les **variables CSS** pour la cohérence
- Respectez les **guidelines WordPress** pour l'admin
- Animations **subtiles** et performantes
- Support du **mode sombre** si possible

## 🌍 Internationalisation

### Ajout de Traductions
```php
// Dans le code PHP
__('Texte à traduire', 'hotel-chatbot');
_e('Texte à afficher', 'hotel-chatbot');

// Dans le JavaScript
wp.i18n.__('Texte à traduire', 'hotel-chatbot');
```

### Nouvelles Langues
- Ajoutez les fichiers `.po` et `.mo` dans `/languages/`
- Testez l'affichage dans la nouvelle langue
- Vérifiez la détection automatique de langue

## 🧪 Tests

### Tests Manuels
- [ ] Installation/désinstallation propre
- [ ] Fonctionnalités de base
- [ ] Interface admin complète
- [ ] Responsive design
- [ ] Compatibilité navigateurs
- [ ] Performance

### Tests Automatisés
```bash
# Si vous ajoutez des tests automatisés
phpunit tests/
```

## 📊 Performance

### Optimisations
- **Lazy loading** des ressources
- **Minification** CSS/JS en production
- **Cache** des requêtes lourdes
- **Optimisation** des requêtes base de données

### Métriques à Surveiller
- Temps de chargement du widget
- Taille des assets
- Nombre de requêtes AJAX
- Utilisation mémoire PHP

## 🔒 Sécurité

### Bonnes Pratiques
- **Validation** de toutes les entrées utilisateur
- **Sanitisation** des données
- **Nonces WordPress** pour les formulaires
- **Échappement** des sorties HTML
- **Permissions** utilisateur appropriées

### Exemple Sécurisé
```php
// Validation et sanitisation
$user_input = sanitize_text_field($_POST['user_input']);

// Vérification nonce
if (!wp_verify_nonce($_POST['nonce'], 'hotel_chatbot_action')) {
    wp_die('Erreur de sécurité');
}

// Vérification permissions
if (!current_user_can('manage_options')) {
    wp_die('Permissions insuffisantes');
}
```

## 📞 Support et Communication

### Canaux de Communication
- **Issues GitHub** : Bugs et fonctionnalités
- **Discussions GitHub** : Questions générales
- **Pull Requests** : Revue de code

### Temps de Réponse
- Issues : 48-72h
- Pull Requests : 3-5 jours
- Questions : 24-48h

## 🏆 Reconnaissance

### Contributeurs
Tous les contributeurs sont listés dans le README et reconnus pour leur travail.

### Types de Contributions Reconnues
- Code (fonctionnalités, corrections)
- Documentation
- Tests
- Traductions
- Signalement de bugs
- Suggestions d'améliorations

## 📜 Licence

En contribuant, vous acceptez que vos contributions soient sous licence **GPL v2 ou ultérieure**.

---

**Merci de contribuer au Hotel Chatbot Plugin ! 🙏**

Pour toute question, n'hésitez pas à ouvrir une Issue ou Discussion sur GitHub.
