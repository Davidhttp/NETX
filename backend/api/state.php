<?php
declare(strict_types=1);
require_once __DIR__.'/_bootstrap.php';
require_once __DIR__.'/../domain.php';
$user=netx_require_login();
if($_SERVER['REQUEST_METHOD']!=='GET') json_out(['success'=>false,'message'=>'Método no permitido.'],405);
$members=netx_members();
// El directorio básico es común; los datos de contacto completos son privados.
if(($user['rolClave']??'')!=='administrador') foreach($members as &$member) {
 if($member['id']!==($user['idMiembro']??null)) { $member['email']=''; $member['telefono']=''; }
}
unset($member);
$attendance=netx_attendance(); $meetings=netx_meetings();
$eligible=array_values(array_filter($meetings,fn($m)=>in_array($m['estado'],['En curso','Finalizada'],true)&&$m['fecha']<=date('Y-m-d')));
$latest=$eligible[0]??null; $distribution=['Presente'=>0,'Suplente'=>0,'Inasistencia'=>0,'Pendiente'=>0,'Sin registro'=>0];
if($latest) foreach($members as $member) {
 if($member['estatus']!=='Activo'||($member['fechaIngreso']&&$member['fechaIngreso']>$latest['fecha'])) continue;
 $record=null;foreach($attendance as $a) if($a['reunionId']===$latest['id']&&$a['miembroId']===$member['id']) {$record=$a;break;}
 if(!$record) $distribution['Sin registro']++;
 elseif($record['estado']==='Confirmada') $distribution[$record['tipo']]++;
 elseif($record['estado']==='Pendiente') $distribution['Pendiente']++;
 else $distribution['Sin registro']++;
}
$notifications=[];
$openIds=array_column(array_filter($meetings,fn($m)=>$m['estado']!=='Finalizada'),'id');
if(in_array($user['rolClave'],['administrador','coordinador'],true)) foreach($attendance as $a) {
 if($a['estado']!=='Pendiente'||!in_array($a['reunionId'],$openIds,true)) continue;
 $names=array_column($members,'nombre','id');
 $notifications[]=['texto'=>($names[$a['miembroId']]??'Socio').' · asistencia pendiente en reunión #'.$a['reunionId'],'href'=>'reuniones.html?id='.$a['reunionId']];
}
if(!in_array($user['rolClave'],['administrador','coordinador'],true)) $attendance=array_values(array_filter($attendance,fn($a)=>$a['miembroId']===($user['idMiembro']??null)));
json_out(['success'=>true,'miembros'=>$members,'categorias'=>netx_db()->query('SELECT nombre FROM categorias WHERE activa=1 ORDER BY nombre')->fetchAll(PDO::FETCH_COLUMN),
 'reglas'=>netx_rules(),'reuniones'=>$meetings,'asistencias'=>$attendance,
 'referidos'=>netx_referrals(),'reunionAsistencia'=>$latest,'distribucionAsistencia'=>$distribution,'notificaciones'=>$notifications]);
