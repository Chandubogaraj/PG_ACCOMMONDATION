<?php
// ============================================================
//  Database Configuration
// ============================================================
define('DB_HOST',     'localhost');
define('DB_USER',     'root');       // Change to your DB username
define('DB_PASS',     '');           // Change to your DB password
define('DB_NAME',     'pg_accommodation');
define('BASE_URL',    'http://localhost/pg-accommodation/');
define('SESSION_KEY', 'pg_user');

// Create connection
function getDB(): mysqli {
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
    if ($conn->connect_error) {
        http_response_code(500);
        die(json_encode(['error' => 'Database connection failed.']));
    }
    $conn->set_charset('utf8mb4');
    return $conn;
}
