<?php
declare(strict_types=1);

/**
 * NETX · auth.php
 * Sesión, roles y permisos por página. Fuente ÚNICA de la matriz de acceso:
 * la usan router.php (bloqueo de rutas), login.php/me.php (se la envían al
 * frontend) y los endpoints de la API (netx_require_role).
 */

require_once __DIR__ . '/database.php';
require_once __DIR__ . '/web.php';

/** Páginas (claves del sidebar) permitidas por rol. */
const NETX_PAGINAS = [
    'administrador' => ['panel','miembros','reglas','reuniones','referidos','perfil','finanzas','cumplimiento','invitados','notificaciones','reportes','usuarios'],
    'administrador_general' => ['panel','miembros','reglas','reuniones','referidos','perfil','finanzas','cumplimiento','invitados','notificaciones','reportes','usuarios'],
    'presidente' => ['panel','reuniones','referidos','perfil','finanzas','cumplimiento','invitados','notificaciones','reportes'],
    'coordinador'   => ['panel','reuniones','referidos','perfil','finanzas','cumplimiento','invitados','notificaciones','reportes'],
    'miembro'       => ['panel','reuniones','referidos','perfil','finanzas','cumplimiento','invitados','notificaciones','reportes'],
    'invitado' => ['panel','perfil','invitados','notificaciones'],
    'prospecto' => ['panel','perfil','invitados','notificaciones'],
];

/** Nombre de archivo (sin extensión) => clave de página. */
const NETX_ARCHIVO_A_PAGINA = [
    'index'     => 'panel',
    'miembros'  => 'miembros',
    'reglas'    => 'reglas',
    'reuniones' => 'reuniones',
    'referidos' => 'referidos',
    'perfil'    => 'perfil',
    'finanzas'=>'finanzas','cumplimiento'=>'cumplimiento','invitados'=>'invitados',
    'notificaciones'=>'notificaciones','reportes'=>'reportes','usuarios'=>'usuarios',
];

function netx_role_pages(string $rolClave): array
{
    return NETX_PAGINAS[strtolower($rolClave)] ?? ['panel', 'perfil'];
}

/** ¿Puede este rol abrir el archivo (ej. "miembros")? Archivos no mapeados: sí, si hay sesión. */
function netx_page_allowed(string $rolClave, string $archivo): bool
{
    $clave = NETX_ARCHIVO_A_PAGINA[$archivo] ?? null;
    return $clave === null || in_array($clave, netx_role_pages($rolClave), true);
}

function netx_session_start(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    $cfg   = netx_config()['session'] ?? [];
    $https = netx_production()||netx_request_https();

    session_name($cfg['name'] ?? 'NETXSESSID');
    session_set_cookie_params([
        'lifetime' => $cfg['lifetime'] ?? 28800,
        'path'     => '/',
        'secure'   => $https,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

/** Mapea el nombre del rol en BD al texto que usa el frontend. */
function netx_rol_label(string $rolBd): string
{
    return [
        'administrador' => 'Administrador',
        'coordinador'   => 'Coordinador',
        'miembro'       => 'Miembro',
        'administrador_general'=>'Administrador general','presidente'=>'Presidente',
        'invitado'=>'Invitado','prospecto'=>'Prospecto',
    ][strtolower($rolBd)] ?? 'Miembro';
}

function netx_current_user(): ?array
{
    netx_session_start();
    return $_SESSION['user'] ?? null;
}

/** Para endpoints JSON: exige sesión (401). Requiere json_out() de _bootstrap.php. */
function netx_require_login(): array
{
    $u = netx_current_user();
    if (!$u) {
        json_out(['success' => false, 'message' => 'No autenticado.'], 401);
    }
    $st=netx_db()->prepare('SELECT u.nombre,u.correo,u.activo,r.nombre AS rol,m.id_miembro,m.activo AS miembro_activo,m.empresa,m.telefono,m.fecha_ingreso,c.nombre AS giro FROM usuarios u JOIN roles r ON r.id_rol=u.id_rol LEFT JOIN miembros m ON m.id_usuario=u.id_usuario LEFT JOIN categorias c ON c.id_categoria=m.id_categoria WHERE u.id_usuario=?');
    $st->execute([$u['id']]); $row=$st->fetch();
    if(!$row || !(int)$row['activo'] || ($row['miembro_activo']!==null && !(int)$row['miembro_activo'])) {
        $_SESSION=[]; session_destroy();
        json_out(['success'=>false,'message'=>'La cuenta ya no está activa.'],401);
    }
    $u=array_replace($u,['nombre'=>$row['nombre'],'email'=>$row['correo'],'rolClave'=>strtolower($row['rol']),
        'rol'=>netx_rol_label($row['rol']),'idMiembro'=>$row['id_miembro']===null?null:(int)$row['id_miembro'],
        'empresa'=>$row['empresa'],'telefono'=>$row['telefono'],'fechaIngreso'=>$row['fecha_ingreso'],'giro'=>$row['giro'],
        'avatar'=>mb_strtoupper(mb_substr($row['nombre'],0,1)),'paginas'=>netx_role_pages($row['rol'])]);
    $_SESSION['user']=$u;
    return $u;
}

/** Para endpoints JSON: exige uno de los roles indicados (403). Ej: netx_require_role('administrador'). */
function netx_require_role(string ...$roles): array
{
    $u = netx_require_login();
    if (!in_array($u['rolClave'] ?? '', $roles, true) && !(($u['rolClave']??'')==='administrador_general'&&in_array('administrador',$roles,true))) {
        json_out(['success' => false, 'message' => 'No tienes permiso para esta acción.'], 403);
    }
    return $u;
}
