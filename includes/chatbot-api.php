<?php
if (!defined('ABSPATH')) {
    exit; // Arrêter l'exécution si ce n'est pas WordPress
}

function send_message_to_chatbot_api($message) {
    $hotel_id = 'ID_HOTEL_HNA'; // t9dr tjibha dynamic mn DB
    $url = 'http://localhost:3000/api/v1/chatbot/' . $hotel_id . '/message';

    $body = json_encode([
        'message' => $message,
        'sessionId' => uniqid('session_', true),
        'context' => new stdClass()
    ]);

    $response = wp_remote_post($url, [
        'method' => 'POST',
        'headers' => [
            'Content-Type' => 'application/json',
        ],
        'body' => $body,
    ]);

    if (is_wp_error($response)) {
        return 'Erreur: ' . $response->get_error_message();
    }

    $data = json_decode(wp_remote_retrieve_body($response), true);
    return $data['data']['message'] ?? 'Aucune réponse.';
}

/**
 * Récupérer l'historique des conversations depuis la base de données
 */
function get_conversation_history_ajax() {
    // Log de démarrage
    error_log('🔍 get_conversation_history_ajax appelée');
    
    // Vérification de sécurité
    if (!wp_verify_nonce($_POST['nonce'], 'hotel_chatbot_nonce')) {
        error_log('🔍 Erreur de nonce');
        wp_die('Erreur de sécurité');
    }

    $user_email = sanitize_email($_POST['user_email']);
    $exclude_session = sanitize_text_field(isset($_POST['exclude_current_session']) ? $_POST['exclude_current_session'] : '');

    error_log('🔍 Email: ' . $user_email . ', Session à exclure: ' . $exclude_session);

    if (empty($user_email)) {
        error_log('🔍 Email vide');
        wp_send_json_error('Email utilisateur requis');
        return;
    }

    global $wpdb;
    error_log('🔍 Connexion à la base de données établie');
    
    try {
        // Récupérer les conversations de cet utilisateur (exclure la session courante)
        $conversations_table = $wpdb->prefix . 'hotel_chatbot_conversations';
        $messages_table = $wpdb->prefix . 'hotel_chatbot_messages';
        
        error_log('🔍 Tables: ' . $conversations_table . ', ' . $messages_table);
        
        // Vérifier si les tables existent
        $table_exists = $wpdb->get_var("SHOW TABLES LIKE '$conversations_table'");
        error_log('🔍 Table conversations existe: ' . ($table_exists ? 'OUI' : 'NON'));
        
        if (!$table_exists) {
            error_log('🔍 Table conversations n\'existe pas');
            wp_send_json_error('Tables de base de données manquantes');
            return;
        }
        
        $exclude_condition = '';
        if (!empty($exclude_session)) {
            $exclude_condition = $wpdb->prepare(" AND c.session_id != %s", $exclude_session);
        }
        
        // Requête pour récupérer les conversations avec leurs messages
        $query = $wpdb->prepare("
            SELECT 
                c.id as conversation_id,
                c.session_id,
                c.created_at,
                c.client_name,
                c.client_email,
                m.id as message_id,
                m.sender,
                m.content,
                m.timestamp as message_timestamp
            FROM {$conversations_table} c
            LEFT JOIN {$messages_table} m ON c.id = m.conversation_id
            WHERE c.client_email = %s
            {$exclude_condition}
            ORDER BY c.created_at DESC, m.timestamp ASC
        ", $user_email);
        
        $results = $wpdb->get_results($query);
        
        if (empty($results)) {
            wp_send_json_success([
                'conversations' => [],
                'message' => 'Aucun historique trouvé'
            ]);
            return;
        }
        
        // Organiser les résultats par conversation
        $conversations = [];
        $current_conversation_id = null;
        $current_conversation = null;
        
        foreach ($results as $row) {
            // Nouvelle conversation
            if ($row->conversation_id !== $current_conversation_id) {
                // Sauvegarder la conversation précédente
                if ($current_conversation !== null) {
                    $conversations[] = $current_conversation;
                }
                
                // Initialiser la nouvelle conversation
                $current_conversation_id = $row->conversation_id;
                $current_conversation = [
                    'id' => $row->conversation_id,
                    'session_id' => $row->session_id,
                    'created_at' => $row->created_at,
                    'client_name' => $row->client_name,
                    'client_email' => $row->client_email,
                    'messages' => []
                ];
            }
            
            // Ajouter le message à la conversation courante (si il existe)
            if (!empty($row->message_id)) {
                $current_conversation['messages'][] = [
                    'id' => $row->message_id,
                    'sender' => $row->sender,
                    'content' => $row->content,
                    'timestamp' => $row->message_timestamp
                ];
            }
        }
        
        // Ajouter la dernière conversation
        if ($current_conversation !== null) {
            $conversations[] = $current_conversation;
        }
        
        // Limiter à 5 conversations maximum pour éviter la surcharge
        $conversations = array_slice($conversations, 0, 5);
        
        wp_send_json_success([
            'conversations' => $conversations,
            'total' => count($conversations),
            'message' => count($conversations) . ' conversation(s) trouvée(s)'
        ]);
        
    } catch (Exception $e) {
        error_log('Erreur lors de la récupération de l\'historique: ' . $e->getMessage());
        wp_send_json_error('Erreur lors de la récupération de l\'historique');
    }
}

// Enregistrer l'action AJAX pour les utilisateurs connectés et non connectés
add_action('wp_ajax_get_conversation_history', 'get_conversation_history_ajax');
add_action('wp_ajax_nopriv_get_conversation_history', 'get_conversation_history_ajax');
