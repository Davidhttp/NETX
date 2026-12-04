<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require_once __DIR__.'/../config/database.php';
$cfg=netx_config()['db'];
if(in_array('--connection',$argv,true)) {
 echo json_encode(['host'=>$cfg['host'],'port'=>$cfg['port'],'dir'=>(string)env('NETX_MYSQL_DATA_DIR','')],JSON_UNESCAPED_UNICODE).PHP_EOL;
 exit;
}
$report=['php'=>PHP_VERSION,'pdo_mysql'=>extension_loaded('pdo_mysql'),'mbstring'=>extension_loaded('mbstring'),
 'host'=>$cfg['host'],'port'=>$cfg['port'],'database'=>$cfg['name'],'connected'=>false,'schemaReady'=>false,'hasAdmin'=>false];
try {
 if(!$report['pdo_mysql']||!$report['mbstring']) throw new RuntimeException('Faltan extensiones PHP.');
 $db=netx_db(); $report['connected']=true;$report['motor']=netx_database_engine((string)$db->query('SELECT VERSION()')->fetchColumn());
 $tables=$db->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN);
 $report['schemaReady']=!array_diff(['usuarios','miembros','referidos','reuniones','asistencias','configuracion_capitulo','visitas','conceptos_cuota','cargos','pagos','incidencias','notificaciones','correo_salida','auditoria'],$tables);
 if(in_array('usuarios',$tables,true)&&in_array('roles',$tables,true)) $report['hasAdmin']=(int)$db->query("SELECT COUNT(*) FROM usuarios u JOIN roles r ON r.id_rol=u.id_rol WHERE r.nombre IN ('administrador','administrador_general') AND u.activo=1")->fetchColumn()>0;
} catch(Throwable $e) { $report['message']='Revisa que MySQL esté iniciado, las extensiones PHP y los datos de .env.'; }
echo json_encode($report,JSON_UNESCAPED_UNICODE|JSON_PRETTY_PRINT).PHP_EOL;
exit($report['connected']&&$report['schemaReady']?0:1);
