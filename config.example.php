<?php
// Copiez ce fichier en config.php (jamais commité) et adaptez-le.
return [
    // 'sqlite' (fichier, aucune configuration) ou 'mysql' (MySQL / MariaDB)
    'db' => [
        'driver' => getenv('DB_DRIVER') ?: 'sqlite',
        // SQLite : chemin du fichier, HORS de la racine web
        'path'   => getenv('DB_PATH') ?: __DIR__ . '/data/app.sqlite',
        // MySQL / MariaDB
        'host'   => getenv('DB_HOST') ?: 'localhost',
        'port'   => getenv('DB_PORT') ?: '3306',
        'name'   => getenv('DB_NAME') ?: 'lastwar',
        'user'   => getenv('DB_USER') ?: 'root',
        'pass'   => getenv('DB_PASS') ?: '',
    ],
    // Fuseau horaire de l'alliance (calcul de « cette semaine » et du jour courant)
    'timezone' => 'Europe/Paris',
    // Cookies de session « Secure » : true en production (HTTPS obligatoire)
    'secure_cookies' => true,
    // Connexion persistante : jours sans visite avant de devoir se reconnecter (prolongée à chaque visite)
    'session_days' => 30,
    // Jeton d'installation : requis pour ouvrir /install.php (laisser vide = installation désactivée)
    'setup_token' => '',
];
