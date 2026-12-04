<?php
declare(strict_types=1);
if(PHP_SAPI!=='cli'){http_response_code(404);exit;}
require_once __DIR__.'/../config/database.php';require_once __DIR__.'/../config/web.php';
$ok=true;$checks=[];
function public_check(string $name,bool $success,string $detail=''): void {global $ok,$checks;$checks[]=['comprobacion'=>$name,'correcto'=>$success,'detalle'=>$detail];if(!$success)$ok=false;}
try{netx_require_public_configuration();public_check('APP_URL HTTPS',netx_production()&&parse_url(netx_app_url(),PHP_URL_SCHEME)==='https');}catch(Throwable $e){public_check('APP_URL HTTPS',false,'Configura APP_ENV=production, APP_DEBUG=false y APP_URL HTTPS sin ruta.');}
foreach(['pdo_mysql','mbstring','openssl'] as $ext)public_check('PHP '.$ext,extension_loaded($ext));
try{$db=netx_db();$engine=netx_database_engine((string)$db->query('SELECT VERSION()')->fetchColumn());public_check('Conexión de base de datos',true,$engine['motor'].' '.$engine['version']);
 $tables=$db->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN);public_check('Esquema preparado',!array_diff(['usuarios','miembros','referidos','reuniones','visitas','pagos','cargos','notificaciones','auditoria'],$tables));
 public_check('Protección de auditoría',(int)$db->query("SELECT COUNT(*) FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA=DATABASE() AND TRIGGER_NAME IN ('netx_auditoria_update','netx_auditoria_delete')")->fetchColumn()===2);
 public_check('Cuenta administrativa',(int)$db->query("SELECT COUNT(*) FROM usuarios u JOIN roles r ON r.id_rol=u.id_rol WHERE u.activo=1 AND r.nombre IN ('administrador','administrador_general')")->fetchColumn()>0);
 $st=$db->query('SELECT correo,password_hash FROM usuarios WHERE activo=1');$demo=false;foreach($st as $u)if(password_verify('Netx2026*',$u['password_hash'])||in_array($u['correo'],['admin@netx.com','coordinador@netx.com','juan.perez@nexuscreativo.com'],true))$demo=true;
 public_check('Sin cuentas de demostración conocidas',!$demo,'Publica una base nueva y crea una cuenta propia; no publiques los usuarios de seed_users.php.');
}catch(Throwable $e){public_check('Conexión y esquema',false,'Revisa la conexión privada, instalación y migraciones; no se muestran credenciales.');}
$from=(string)env('MAIL_FROM','');$username=(string)env('MAIL_USERNAME','');
public_check('SMTP real',env('MAIL_TRANSPORT')==='smtp'&&env('MAIL_HOST','')!==''&&env('MAIL_PASSWORD','')!==''&&filter_var($from,FILTER_VALIDATE_EMAIL)!==false&&filter_var($username,FILTER_VALIDATE_EMAIL)!==false&&!preg_match('/\.(test|invalid)$/i',$from)&&in_array(env('MAIL_ENCRYPTION'),['tls','ssl'],true));
echo json_encode(['listo'=>$ok,'comprobaciones'=>$checks],JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE).PHP_EOL;exit($ok?0:1);
