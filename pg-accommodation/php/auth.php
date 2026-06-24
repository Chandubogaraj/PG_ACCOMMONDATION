<?php
// ============================================================
//  auth.php – handles login, signup, logout via AJAX POST
// ============================================================
session_start();
header('Content-Type: application/json');
require_once 'config.php';

$action = $_POST['action'] ?? '';

switch ($action) {

    // --------------------------------------------------
    case 'signup':
        $name  = trim($_POST['name']  ?? '');
        $email = trim($_POST['email'] ?? '');
        $pass  = $_POST['password']   ?? '';
        $phone = trim($_POST['phone'] ?? '');

        if (!$name || !$email || !$pass) {
            echo json_encode(['success' => false, 'msg' => 'All fields are required.']);
            exit;
        }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            echo json_encode(['success' => false, 'msg' => 'Invalid email address.']);
            exit;
        }

        $db   = getDB();
        $stmt = $db->prepare('SELECT id FROM users WHERE email = ?');
        $stmt->bind_param('s', $email);
        $stmt->execute();
        if ($stmt->get_result()->num_rows > 0) {
            echo json_encode(['success' => false, 'msg' => 'Email already registered.']);
            exit;
        }

        $hash = password_hash($pass, PASSWORD_BCRYPT);
        $ins  = $db->prepare('INSERT INTO users (name, email, password, phone) VALUES (?,?,?,?)');
        $ins->bind_param('ssss', $name, $email, $hash, $phone);
        if ($ins->execute()) {
            $_SESSION[SESSION_KEY] = ['id' => $ins->insert_id, 'name' => $name, 'email' => $email];
            echo json_encode(['success' => true, 'name' => $name]);
        } else {
            echo json_encode(['success' => false, 'msg' => 'Registration failed. Try again.']);
        }
        break;

    // --------------------------------------------------
    case 'login':
        $email = trim($_POST['email'] ?? '');
        $pass  = $_POST['password']   ?? '';

        if (!$email || !$pass) {
            echo json_encode(['success' => false, 'msg' => 'Email and password required.']);
            exit;
        }

        $db   = getDB();
        $stmt = $db->prepare('SELECT id, name, email, password FROM users WHERE email = ?');
        $stmt->bind_param('s', $email);
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();

        if ($row && password_verify($pass, $row['password'])) {
            $_SESSION[SESSION_KEY] = ['id' => $row['id'], 'name' => $row['name'], 'email' => $row['email']];
            echo json_encode(['success' => true, 'name' => $row['name']]);
        } else {
            echo json_encode(['success' => false, 'msg' => 'Invalid email or password.']);
        }
        break;

    // --------------------------------------------------
    case 'logout':
        session_destroy();
        echo json_encode(['success' => true]);
        break;

    // --------------------------------------------------
    case 'status':
        if (!empty($_SESSION[SESSION_KEY])) {
            echo json_encode(['loggedIn' => true, 'name' => $_SESSION[SESSION_KEY]['name']]);
        } else {
            echo json_encode(['loggedIn' => false]);
        }
        break;

    default:
        echo json_encode(['success' => false, 'msg' => 'Unknown action.']);
}
