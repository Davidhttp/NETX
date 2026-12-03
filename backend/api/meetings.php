<?php
declare(strict_types=1);
require_once __DIR__.'/_bootstrap.php';
require_once __DIR__.'/../domain.php';
$user=netx_require_login(); $method=$_SERVER['REQUEST_METHOD'];
if($method==='GET') json_out(['success'=>true,'reuniones'=>netx_meetings()]);
if(!in_array($method,['POST','PATCH'],true)) json_out(['success'=>false,'message'=>'Método no permitido.'],405);
netx_require_role('administrador','coordinador'); $data=netx_body();$db=netx_db();
$id=(int)($data['id']??0); $old=null;
if($id) { $st=$db->prepare('SELECT * FROM reuniones WHERE id=?');$st->execute([$id]);$old=$st->fetch();if(!$old) json_out(['success'=>false,'message'=>'Reunión no encontrada.'],404); }
if($old && $old['estado']==='Finalizada') json_out(['success'=>false,'message'=>'La reunión ya está finalizada.'],409);
$previous=$old?json_decode($old['datos'],true):['ordenDelDia'=>[],'ponentesPrincipales'=>[],'capacitacion'=>['tema'=>'','instructor'=>''],'invitados'=>[]];
if(($data['action']??'')==='guest') {
 if(!$old) json_out(['success'=>false,'message'=>'Selecciona una reunión.'],422);
 $guest=$data['invitado']??[];
 $nombre=netx_field($guest,'nombre',100);$empresa=netx_field($guest,'empresa',150);$origin=netx_field($guest,'invitadoPor',100);
 $st=$db->prepare('SELECT id_miembro FROM miembros WHERE nombre=? AND activo=1');$st->execute([$origin]);if(!$st->fetchColumn()) json_out(['success'=>false,'message'=>'Socio anfitrión inválido.'],422);
 // Se bloquea la fila para no perder invitados registrados simultáneamente.
 $db->beginTransaction();$st=$db->prepare('SELECT datos,estado FROM reuniones WHERE id=? FOR UPDATE');$st->execute([$id]);$locked=$st->fetch();
 if($locked['estado']==='Finalizada') json_out(['success'=>false,'message'=>'La reunión ya está finalizada.'],409);
 $previous=json_decode($locked['datos'],true);
 $previous['invitados'][]=['nombre'=>$nombre,'empresa'=>$empresa,'invitadoPor'=>$origin];
 $db->prepare('UPDATE reuniones SET datos=? WHERE id=?')->execute([json_encode($previous,JSON_UNESCAPED_UNICODE),$id]);$db->commit();
} else {
 $fecha=netx_field($data,'fecha',10);$dt=DateTimeImmutable::createFromFormat('!Y-m-d',$fecha);
 $inicio=netx_field($data,'horaInicio',5);$fin=netx_field($data,'horaFin',5);$sede=netx_field($data,'sede',200);
 if(!$dt||$dt->format('Y-m-d')!==$fecha||!preg_match('/^([01]\d|2[0-3]):[0-5]\d$/',$inicio)||!preg_match('/^([01]\d|2[0-3]):[0-5]\d$/',$fin)||$fin<=$inicio) json_out(['success'=>false,'message'=>'Revisa fecha y horario de la reunión.'],422);
 $estado=netx_field($data,'estado',20);if(!in_array($estado,['Programada','En curso','Finalizada'],true)) json_out(['success'=>false,'message'=>'Estado inválido.'],422);
 $agenda=$data['ordenDelDia']??[];if(!is_array($agenda)||count($agenda)>30) json_out(['success'=>false,'message'=>'Agenda inválida.'],422);
 $agenda=array_map(fn($line)=>netx_field(['line'=>$line],'line',300),$agenda);
 $cap=$data['capacitacion']??[];$cap=['tema'=>netx_field($cap,'tema',150,false),'instructor'=>netx_field($cap,'instructor',100,false)];
 $speakers=$data['ponentesPrincipales']??[];
 if(!is_array($speakers)||count($speakers)>netx_rules()['presentacionesPorReunion']) json_out(['success'=>false,'message'=>'Se excede el número de presentaciones permitido.'],422);
 $seen=[];$clean=[];
 foreach($speakers as $speaker) {
  $mid=netx_int($speaker['miembroId']??null,1,PHP_INT_MAX,'ponente');
  $st=$db->prepare('SELECT nombre FROM miembros WHERE id_miembro=? AND activo=1');$st->execute([$mid]);$name=$st->fetchColumn();
  if(!$name||in_array($mid,$seen,true)) json_out(['success'=>false,'message'=>'Ponente inválido o repetido.'],422);
  $clean[]=['miembroId'=>$mid,'nombre'=>$name,'tema'=>netx_field($speaker,'tema',200)];$seen[]=$mid;
 }
 $previous=array_replace($previous,['ordenDelDia'=>$agenda,'capacitacion'=>$cap,'ponentesPrincipales'=>$clean]);
 if($old) $db->prepare('UPDATE reuniones SET fecha=?,hora_inicio=?,hora_fin=?,sede=?,estado=?,datos=? WHERE id=?')->execute([$fecha,$inicio,$fin,$sede,$estado,json_encode($previous,JSON_UNESCAPED_UNICODE),$id]);
 else { $db->prepare('INSERT INTO reuniones(fecha,hora_inicio,hora_fin,sede,estado,datos) VALUES(?,?,?,?,?,?)')->execute([$fecha,$inicio,$fin,$sede,$estado,json_encode($previous,JSON_UNESCAPED_UNICODE)]);$id=(int)$db->lastInsertId(); }
}
json_out(['success'=>true,'id'=>$id],$old?200:201);
