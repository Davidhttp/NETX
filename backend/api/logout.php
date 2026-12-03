<?php
declare(strict_types=1);

/** NETX · POST /backend/api/logout.php — destruye la sesión. */

require_once __DIR__ . '/_bootstrap.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_out(['success'=>false,'message'=>'Método no permitido.'],405);
netx_session_start();

$_SESSION = [];
if (ini_get('session.use_cookies')) {
    $p = session_get_cookie_params();
    setcookie(session_name(), '', time() - 42000, $p['path'], $p['domain'], $p['secure'], $p['httponly']);
}
session_destroy();

json_out(['success' => true]);
