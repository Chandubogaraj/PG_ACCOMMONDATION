<?php
// ============================================================
//  properties.php – REST-ish API for property data
//  GET  ?action=list   [&city=&gender=&min=&max=]
//  GET  ?action=detail&id=
//  POST action=interest  (toggle shortlist)
// ============================================================
session_start();
header('Content-Type: application/json');
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];
$action = ($method === 'GET') ? ($_GET['action'] ?? '') : ($_POST['action'] ?? '');
$db     = getDB();

// ---- helper: current user id or null ----
$uid = $_SESSION[SESSION_KEY]['id'] ?? null;

// ============================================================
switch ($action) {

    // --------------------------------------------------
    case 'list':
        $city   = trim($_GET['city']   ?? '');
        $gender = trim($_GET['gender'] ?? '');
        $min    = (float)($_GET['min'] ?? 0);
        $max    = (float)($_GET['max'] ?? 99999);

        $sql    = 'SELECT p.*';
        if ($uid) {
            $sql .= ", IF(iu.user_id IS NOT NULL, 1, 0) AS is_interested";
        } else {
            $sql .= ", 0 AS is_interested";
        }
        $sql .= ' FROM properties p';
        if ($uid) {
            $sql .= " LEFT JOIN interested_users iu ON iu.property_id = p.id AND iu.user_id = $uid";
        }
        $sql .= ' WHERE p.price BETWEEN ? AND ?';

        $types  = 'dd';
        $params = [$min, $max];

        if ($city) {
            $sql    .= ' AND p.city = ?';
            $types  .= 's';
            $params[] = $city;
        }
        if ($gender && $gender !== 'Any') {
            $sql    .= ' AND (p.gender = ? OR p.gender = "Any")';
            $types  .= 's';
            $params[] = $gender;
        }
        $sql .= ' ORDER BY p.rating DESC';

        $stmt = $db->prepare($sql);
        $stmt->bind_param($types, ...$params);
        $stmt->execute();
        $rows = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
        echo json_encode(['success' => true, 'data' => $rows]);
        break;

    // --------------------------------------------------
    case 'detail':
        $id = (int)($_GET['id'] ?? 0);
        if (!$id) { echo json_encode(['success' => false, 'msg' => 'Invalid ID']); exit; }

        // Property row
        $stmt = $db->prepare('SELECT * FROM properties WHERE id = ?');
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $prop = $stmt->get_result()->fetch_assoc();
        if (!$prop) { echo json_encode(['success' => false, 'msg' => 'Not found']); exit; }

        // Amenities
        $stmt2 = $db->prepare(
            'SELECT a.name FROM amenities a
             JOIN property_amenities pa ON pa.amenity_id = a.id
             WHERE pa.property_id = ?'
        );
        $stmt2->bind_param('i', $id);
        $stmt2->execute();
        $amenities = array_column($stmt2->get_result()->fetch_all(MYSQLI_ASSOC), 'name');

        // Interested count
        $stmt3 = $db->prepare('SELECT COUNT(*) AS cnt FROM interested_users WHERE property_id = ?');
        $stmt3->bind_param('i', $id);
        $stmt3->execute();
        $cnt = $stmt3->get_result()->fetch_assoc()['cnt'];

        // Is current user interested?
        $isInt = false;
        if ($uid) {
            $stmt4 = $db->prepare('SELECT 1 FROM interested_users WHERE user_id = ? AND property_id = ?');
            $stmt4->bind_param('ii', $uid, $id);
            $stmt4->execute();
            $isInt = $stmt4->get_result()->num_rows > 0;
        }

        $prop['amenities']       = $amenities;
        $prop['interested_count'] = (int)$cnt;
        $prop['is_interested']   = $isInt;

        echo json_encode(['success' => true, 'data' => $prop]);
        break;

    // --------------------------------------------------
    case 'interest':
        if (!$uid) { echo json_encode(['success' => false, 'msg' => 'Login required']); exit; }
        $pid = (int)($_POST['property_id'] ?? 0);
        if (!$pid) { echo json_encode(['success' => false, 'msg' => 'Invalid property']); exit; }

        // Check existing
        $check = $db->prepare('SELECT 1 FROM interested_users WHERE user_id = ? AND property_id = ?');
        $check->bind_param('ii', $uid, $pid);
        $check->execute();

        if ($check->get_result()->num_rows > 0) {
            // Remove interest
            $del = $db->prepare('DELETE FROM interested_users WHERE user_id = ? AND property_id = ?');
            $del->bind_param('ii', $uid, $pid);
            $del->execute();
            echo json_encode(['success' => true, 'interested' => false]);
        } else {
            // Add interest
            $ins = $db->prepare('INSERT INTO interested_users (user_id, property_id) VALUES (?,?)');
            $ins->bind_param('ii', $uid, $pid);
            $ins->execute();
            echo json_encode(['success' => true, 'interested' => true]);
        }
        break;

    // --------------------------------------------------
    case 'shortlist':
        // Returns all shortlisted properties for current user
        if (!$uid) { echo json_encode(['success' => false, 'msg' => 'Login required']); exit; }
        $stmt = $db->prepare(
            'SELECT p.*, 1 AS is_interested FROM properties p
             JOIN interested_users iu ON iu.property_id = p.id
             WHERE iu.user_id = ?'
        );
        $stmt->bind_param('i', $uid);
        $stmt->execute();
        $rows = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
        echo json_encode(['success' => true, 'data' => $rows]);
        break;

    // --------------------------------------------------
    case 'cities':
        $res   = $db->query('SELECT DISTINCT city FROM properties ORDER BY city');
        $cities = array_column($res->fetch_all(MYSQLI_ASSOC), 'city');
        echo json_encode(['success' => true, 'data' => $cities]);
        break;

    default:
        echo json_encode(['success' => false, 'msg' => 'Unknown action']);
}
