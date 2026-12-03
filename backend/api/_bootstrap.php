<?php
declare(strict_types=1);

/**
 * NETX · _bootstrap.php
 * Utilidades comunes de los endpoints: JSON y errores.
 * (Sesión y roles viven en backend/config/auth.php)
 */

require_once __DIR__ . '/../config/auth.php';
ini_set('display_errors','0');ini_set('log_errors','1');

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function json_out(array $data, int $status = 200): never
{
    if(function_exists('netx_api_event')) {
        try {netx_api_event($data,$status);}catch(Throwable $e){error_log('[NETX eventos] '.$e->getMessage());}
    }
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

set_exception_handler(function (Throwable $e) {
    error_log('[NETX] ' . $e->getMessage());
    if($e instanceof PDOException&&($e->getCode()==='40001'||in_array((int)($e->errorInfo[1]??0),[1205,1213],true))){
        if(netx_db()->inTransaction())netx_db()->rollBack();
        json_out(['success'=>false,'message'=>'Otra operación está modificando estos registros. Reintenta; no se aplicó esta transacción.'],409);
    }
    json_out(['success' => false, 'message' => 'Error interno del servidor.'], 500);
});
require_once __DIR__.'/../gestion.php';
