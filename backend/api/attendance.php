<?php
declare(strict_types=1);
require_once __DIR__.'/_bootstrap.php';
require_once __DIR__.'/../domain.php';
$user=netx_require_login();$method=$_SERVER['REQUEST_METHOD'];
if(!in_array($method,['POST','PATCH'],true)) json_out(['success'=>false,'message'=>'Método no permitido.'],405);
$data=netx_body(); $rid=netx_int($data['reunionId']??null,1,PHP_INT_MAX,'reunión');
$mid=$method==='POST'?(int)($user['idMiembro']??0):netx_int($data['miembroId']??null,1,PHP_INT_MAX,'miembro');
if($method==='PATCH') netx_require_role('administrador','coordinador');
$db=netx_db();$db->beginTransaction();
$st=$db->prepare('SELECT estado,fecha,hora_inicio FROM reuniones WHERE id=? FOR UPDATE');$st->execute([$rid]);$meeting=$st->fetch();
if(!$meeting) json_out(['success'=>false,'message'=>'Reunión no encontrada.'],404);
if($meeting['estado']==='Finalizada') json_out(['success'=>false,'message'=>'La reunión ya está finalizada.'],409);
if($method==='POST'&&$meeting['fecha']!==date('Y-m-d'))json_out(['success'=>false,'message'=>'Solo puedes marcar asistencia el día de la reunión.'],422);
$st=$db->prepare('SELECT id_miembro FROM miembros WHERE id_miembro=? AND activo=1');$st->execute([$mid]);if(!$st->fetchColumn()) json_out(['success'=>false,'message'=>'Miembro inactivo o inválido.'],422);
$st=$db->prepare('SELECT * FROM asistencias WHERE reunion_id=? AND miembro_id=?');$st->execute([$rid,$mid]);$previous=$st->fetch();
if(($data['action']??'')==='pitch') {
 if($method!=='PATCH') json_out(['success'=>false,'message'=>'Acción no permitida.'],403);
 if(!$previous||$previous['estado']!=='Confirmada'||$previous['tipo']!=='Presente') json_out(['success'=>false,'message'=>'Confirma primero la asistencia presencial del socio.'],422);
 $seconds=netx_int($data['tiempoSegundos']??null,0,netx_rules()['duracionPitchSegundos'],'tiempo');
 $db->prepare('UPDATE asistencias SET pitch_realizado=1,pitch_tiempo_seg=? WHERE reunion_id=? AND miembro_id=?')->execute([$seconds,$rid,$mid]);
} else {
 $tipo=netx_field($data,'tipo',20);$estado=$method==='POST'?'Pendiente':netx_field($data,'estado',20);
 if(!in_array($tipo,['Presente','Suplente','Inasistencia'],true)||!in_array($estado,['Pendiente','Confirmada','Rechazada'],true)) json_out(['success'=>false,'message'=>'Asistencia inválida.'],422);
 if($method==='POST'&&$tipo==='Inasistencia') json_out(['success'=>false,'message'=>'La inasistencia la registra la administración.'],403);
 if($method==='POST'&&$previous&&$previous['estado']==='Confirmada') json_out(['success'=>false,'message'=>'La asistencia ya fue confirmada. Solicita la corrección al administrador.'],409);
 $suplente=netx_field($data,'suplente',200,false);
 if($tipo==='Suplente'&&$suplente==='') $suplente=$previous['suplente']??'';
 if($tipo==='Suplente'&&$suplente==='') json_out(['success'=>false,'message'=>'Indica el nombre del suplente.'],422);
 $db->prepare('INSERT INTO asistencias(reunion_id,miembro_id,estado,tipo,suplente) VALUES(?,?,?,?,?) ON DUPLICATE KEY UPDATE estado=VALUES(estado),tipo=VALUES(tipo),suplente=VALUES(suplente)')->execute([$rid,$mid,$estado,$tipo,$tipo==='Suplente'?$suplente:null]);
 $registered=$previous['hora_registro']??date('Y-m-d H:i:s');$punctual=$tipo==='Inasistencia'?'No aplica':($registered>$meeting['fecha'].' '.$meeting['hora_inicio']?'Retardo':'Puntual');
 $cause=array_key_exists('causa',$data)?netx_field($data,'causa',500,false):($previous['causa']??'');$notes=array_key_exists('observaciones',$data)?netx_field($data,'observaciones',1000,false):($previous['observaciones']??'');
 $db->prepare('UPDATE asistencias SET puntualidad=?,causa=?,observaciones=? WHERE reunion_id=? AND miembro_id=?')->execute([$punctual,$cause,$notes,$rid,$mid]);
}
$db->commit();json_out(['success'=>true]);
