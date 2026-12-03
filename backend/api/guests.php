<?php
declare(strict_types=1);
require_once __DIR__.'/_bootstrap.php';$u=netx_require_login();$db=netx_db();$manage=netx_admin($u)||in_array($u['rolClave'],['coordinador','presidente'],true);
function netx_guest_capacity(array $m): array {
 return netx_capacity($m);
}
if($_SERVER['REQUEST_METHOD']==='GET'){
 $meetings=[];foreach(netx_meetings() as $m)$meetings[]=['id'=>$m['id'],'fecha'=>$m['fecha'],'horaInicio'=>$m['horaInicio'],'sede'=>$m['sede'],'estado'=>$m['estado']]+netx_guest_capacity($m);
 $hosts=array_map(fn($m)=>['id'=>$m['id'],'nombre'=>$m['nombre'],'empresa'=>$m['empresa'],'giro'=>$m['giro']],array_values(array_filter(netx_members(),fn($m)=>$m['estatus']==='Activo')));
 json_out(['success'=>true,'visitas'=>netx_visits($u),'reuniones'=>$meetings,'anfitriones'=>$hosts,'puedeAdministrar'=>$manage,'puedeConvertir'=>netx_admin($u)]);
}
if(!in_array($_SERVER['REQUEST_METHOD'],['POST','PATCH'],true))json_out(['success'=>false,'message'=>'Método no permitido.'],405);
$d=netx_body();$id=(int)($d['id']??0);$db->beginTransaction();$db->query('SELECT id FROM configuracion_capitulo WHERE id=1 FOR UPDATE')->fetch();
try{
 if(!$id){
  $rid=netx_int($d['reunionId']??null,1,PHP_INT_MAX,'reunión');$st=$db->prepare('SELECT * FROM reuniones WHERE id=? FOR UPDATE');$st->execute([$rid]);$row=$st->fetch();
  if(!$row||$row['estado']==='Finalizada')json_out(['success'=>false,'message'=>'La reunión no está abierta.'],409);
  $m=json_decode($row['datos'],true)+['id'=>(int)$row['id'],'fecha'=>$row['fecha']];if(netx_guest_capacity($m)['disponibles']<1)json_out(['success'=>false,'message'=>'No hay lugares disponibles. El cupo incluye socios activos e invitados registrados.'],409);
  $host=($manage||netx_external($u))?netx_int($d['anfitrionId']??null,1,PHP_INT_MAX,'anfitrión'):(int)($u['idMiembro']??0);
  $st=$db->prepare('SELECT id_miembro FROM miembros WHERE id_miembro=? AND activo=1');$st->execute([$host]);if(!$st->fetchColumn())json_out(['success'=>false,'message'=>'Selecciona un socio anfitrión activo.'],422);
  $name=netx_external($u)?$u['nombre']:netx_field($d,'nombre',100);$email=netx_external($u)?$u['email']:netx_field($d,'email',150);$email=strtolower($email);
  if(!filter_var($email,FILTER_VALIDATE_EMAIL))json_out(['success'=>false,'message'=>'Correo de invitado inválido.'],422);
  $db->prepare('INSERT INTO visitas(reunion_id,anfitrion_id,nombre,empresa,giro,email,telefono) VALUES(?,?,?,?,?,?,?)')->execute([$rid,$host,$name,netx_field($d,'empresa',150),netx_field($d,'giro',100),$email,netx_field($d,'telefono',30)]);$id=(int)$db->lastInsertId();
  netx_audit('Registrar invitado','visitas',$id,['reunion_id'=>$rid,'anfitrion_id'=>$host]);netx_notify_member($host,'invitados','Invitado registrado: '.$name.' · reunión #'.$rid,'invitados.html','visita:'.$id);
  $st=$db->prepare('SELECT id_usuario FROM usuarios WHERE correo=?');$st->execute([$email]);$uid=$st->fetchColumn();if($uid)netx_notice((int)$uid,'invitados','Tu visita a la reunión #'.$rid.' fue registrada.','invitados.html','visita:'.$id);
 }else{
  $st=$db->prepare('SELECT reunion_id FROM visitas WHERE id=?');$st->execute([$id]);$rid=$st->fetchColumn();if(!$rid)json_out(['success'=>false,'message'=>'Invitado inexistente.'],404);
  $st=$db->prepare('SELECT estado FROM reuniones WHERE id=? FOR UPDATE');$st->execute([$rid]);$meetingState=$st->fetchColumn();
  $st=$db->prepare('SELECT * FROM visitas WHERE id=? FOR UPDATE');$st->execute([$id]);$old=$st->fetch();$state=netx_field($d,'estado',20);
  if(!$manage&&($state!=='Cancelado'||((int)$old['anfitrion_id']!==($u['idMiembro']??0)&&strtolower($old['email'])!==strtolower($u['email']))))json_out(['success'=>false,'message'=>'Solo puedes cancelar tus propias invitaciones.'],403);
  if(!in_array($state,['Confirmado','Asistio','Inasistencia','Prospecto','Cancelado'],true)||in_array($old['estado'],['Convertido','Cancelado'],true))json_out(['success'=>false,'message'=>'Transición de invitado inválida.'],422);
  if($meetingState==='Finalizada'&&!($manage&&$state==='Prospecto'))json_out(['success'=>false,'message'=>'No se cambia la asistencia de una reunión finalizada.'],409);
  $db->prepare("UPDATE visitas SET estado=?,asistencia=CASE WHEN ?='Asistio' THEN 'Presente' WHEN ?='Inasistencia' THEN 'Inasistencia' ELSE asistencia END WHERE id=?")->execute([$state==='Inasistencia'?$old['estado']:$state,$state,$state,$id]);
  if($state==='Prospecto')$db->prepare("UPDATE usuarios u JOIN roles r ON r.nombre='prospecto' JOIN roles actual ON actual.id_rol=u.id_rol SET u.id_rol=r.id_rol WHERE u.correo=? AND actual.nombre='invitado'")->execute([$old['email']]);
  netx_audit('Actualizar invitado','visitas',$id,['estado'=>$state]);netx_notify_member((int)$old['anfitrion_id'],'invitados','Visita #'.$id.' · '.$old['nombre'].' · '.$state,'invitados.html','visita:'.$id.':'.$state);
  $st=$db->prepare('SELECT id_usuario FROM usuarios WHERE correo=?');$st->execute([$old['email']]);if($uid=$st->fetchColumn())netx_notice((int)$uid,'invitados','Tu visita #'.$id.' quedó '.$state.'.','invitados.html','visita:'.$id.':'.$state);
 }
 $db->commit();json_out(['success'=>true,'id'=>$id],201);
}catch(PDOException $e){if($db->inTransaction())$db->rollBack();if($e->getCode()==='23000')json_out(['success'=>false,'message'=>'Ese invitado ya está registrado en esa reunión.'],409);throw $e;}
