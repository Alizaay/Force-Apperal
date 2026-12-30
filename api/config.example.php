<?php
/**
 * Copy this file to api/config.php and fill in your Namecheap MySQL details.
 * Never commit api/config.php.
 */
return [
    'db_host' => 'localhost',
    'db_name' => 'cpaneluser_gilltrade',
    'db_user' => 'cpaneluser_gtcadmin',
    'db_pass' => 'CHANGE_ME',
    'db_charset' => 'utf8mb4',

    // Browser origins allowed to call the API with cookies (Vite local dev).
    'cors_origins' => [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'http://localhost:4173',
        'http://127.0.0.1:4173',
    ],

    'upload_max_bytes' => 5 * 1024 * 1024, // 5 MB
    'session_name' => 'GTCADMINSESSID',

    // Used only by api/setup.php while no admin account exists.
    'setup_token' => 'CHANGE_THIS_SETUP_TOKEN',
];
