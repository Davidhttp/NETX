<?php
declare(strict_types=1);
require_once __DIR__.'/_bootstrap.php';
require_once __DIR__.'/../domain.php';
$user=netx_require_login(); $method=$_SERVER['REQUEST_METHOD'];
if(netx_external($user))json_out(['success'=>false,'message'=>'Consulta tus invitaciones en Invitados.'],403);
if($method==='GET') {
 if(($_GET['action']??'')==='rotation'){$excluded=(int)($_GET['exclude']??0);$limit=netx_rules()['presentacionesPorReunion'];foreach(netx_meetings() as $m)if($m['id']===$excluded)$limit=$m['presentacionesObjetivo']??(count($m['ponentesPrincipales'])?:$limit);json_out(['success'=>true,'ponentes'=>array_slice(netx_rotation($excluded),0,$limit)]);}
 json_out(['success'=>true,'reuniones'=>netx_meetings()]);
}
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
 $db->beginTransaction();$db->query('SELECT id FROM configuracion_capitulo WHERE id=1 FOR UPDATE')->fetch();$st=$db->prepare('SELECT datos,estado FROM reuniones WHERE id=? FOR UPDATE');$st->execute([$id]);$locked=$st->fetch();
 if($locked['estado']==='Finalizada') json_out(['success'=>false,'message'=>'La reunión ya está finalizada.'],409);
 $previous=json_decode($locked['datos'],true);
 if(netx_capacity(array_replace($previous,['id'=>$id,'fecha'=>$old['fecha']]))['disponibles']<1)json_out(['success'=>false,'message'=>'La sede no tiene lugares disponibles.'],409);
 $previous['invitados'][]=['nombre'=>$nombre,'empresa'=>$empresa,'invitadoPor'=>$origin];
 $db->prepare('UPDATE reuniones SET datos=? WHERE id=?')->execute([json_encode($previous,JSON_UNESCAPED_UNICODE),$id]);$db->commit();
} else {
 $fecha=netx_field($data,'fecha',10);$dt=DateTimeImmutable::createFromFormat('!Y-m-d',$fecha);
 $inicio=netx_field($data,'horaInicio',5);$fin=netx_field($data,'horaFin',5);$sede=netx_field($data,'sede',200);
 if(!$dt||$dt->format('Y-m-d')!==$fecha||!preg_match('/^([01]\d|2[0-3]):[0-5]\d$/',$inicio)||!preg_match('/^([01]\d|2[0-3]):[0-5]\d$/',$fin)||$fin<=$inicio) json_out(['success'=>false,'message'=>'Revisa fecha y horario de la reunión.'],422);
 $estado=netx_field($data,'estado',20);if(!in_array($estado,['Programada','En curso','Finalizada'],true)) json_out(['success'=>false,'message'=>'Estado inválido.'],422);
 $agenda=$data['ordenDelDia']??[];if(!is_array($agenda)||count($agenda)>30) json_out(['success'=>false,'message'=>'Agenda inválida.'],422);
 $agenda=array_map(fn($line)=>netx_field(['line'=>$line],'line',300),$agenda);
 $agendaTimes=$data['duracionesAgenda']??($previous['duracionesAgenda']??[]);if(!is_array($agendaTimes)||($agendaTimes&&count($agendaTimes)!==count($agenda)))json_out(['success'=>false,'message'=>'Indica un tiempo en minutos por cada actividad, o deja todos los tiempos vacíos.'],422);$agendaTimes=array_map(fn($v)=>netx_int($v,1,240,'duración de actividad'),$agendaTimes);
 $cap=$data['capacitacion']??[];$cap=['tema'=>netx_field($cap,'tema',150,false),'instructor'=>netx_field($cap,'instructor',100,false),'duracionMinutos'=>netx_int($cap['duracionMinutos']??10,1,240,'duración de capacitación'),'material'=>netx_field($cap,'material',500,false)];
 if($cap['material']!==''&&!preg_match('#^https?://#i',$cap['material']))json_out(['success'=>false,'message'=>'El material debe ser un enlace http o https.'],422);
 $capacity=netx_int($data['capacidad']??($previous['capacidad']??netx_rules()['capacidadLugar']??40),1,10000,'capacidad de la sede');
 $speakers=($data['rotacionAutomatica']??false)===true?[]:($data['ponentesPrincipales']??[]);
 $limit=$old?(int)($previous['presentacionesObjetivo']??(count($previous['ponentesPrincipales']??[])?:netx_rules()['presentacionesPorReunion'])):netx_rules()['presentacionesPorReunion'];
 if(!is_array($speakers)||count($speakers)>$limit) json_out(['success'=>false,'message'=>'Se excede el número de presentaciones permitido para esta reunión.'],422);
 // Serializa las asignaciones para que dos altas simultáneas no tomen el mismo turno.
 $db->beginTransaction();$db->query('SELECT id FROM configuracion_capitulo WHERE id=1 FOR UPDATE')->fetch();
 if($old) { $st=$db->prepare('SELECT * FROM reuniones WHERE id=? FOR UPDATE');$st->execute([$id]);$locked=$st->fetch();if($locked['estado']==='Finalizada') json_out(['success'=>false,'message'=>'La reunión ya está finalizada.'],409);$old=$locked;$previous=json_decode($locked['datos'],true); }
 $prior=[];foreach($previous['ponentesPrincipales']??[] as $s)$prior[(int)$s['miembroId']]=netx_presentation($s,(int)netx_rules()['duracionPresentacionMinutos']);
 $seen=[];$clean=[];
 foreach($speakers as $speaker) {
  $mid=netx_int($speaker['miembroId']??null,1,PHP_INT_MAX,'ponente');
  $before=$prior[$mid]??null;$st=$db->prepare('SELECT nombre,activo FROM miembros WHERE id_miembro=?');$st->execute([$mid]);$member=$st->fetch();$name=$member['nombre']??null;
  if(!$name||(!$member['activo']&&(!$before||netx_presentation_status($before)==='Pendiente'))||in_array($mid,$seen,true)) json_out(['success'=>false,'message'=>'Ponente inválido, inactivo o repetido.'],422);
  $topic=netx_field($speaker,'tema',200);
  if($before&&netx_presentation_status($before)!=='Pendiente'&&$topic!==$before['tema'])json_out(['success'=>false,'message'=>'No puedes cambiar el tema de una ponencia con resultado registrado. Corrige su resultado antes de reprogramarla.'],409);
  $clean[]=$before?array_replace($before,['nombre'=>netx_presentation_status($before)==='Pendiente'?$name:$before['nombre'],'tema'=>$topic]):netx_presentation(['miembroId'=>$mid,'nombre'=>$name,'tema'=>$topic],(int)netx_rules()['duracionPresentacionMinutos']);$seen[]=$mid;
 }
 foreach(netx_rotation($id) as $candidate) {
  if(count($clean)>=$limit) break;
  if(!in_array($candidate['miembroId'],$seen,true)) {$clean[]=netx_presentation($candidate,(int)netx_rules()['duracionPresentacionMinutos']);$seen[]=$candidate['miembroId'];}
 }
 foreach($prior as $mid=>$before)if(netx_presentation_status($before)!=='Pendiente'){
  if(!in_array($mid,$seen,true))json_out(['success'=>false,'message'=>'No puedes eliminar una ponencia cuyo resultado ya se registró.'],409);
  $saved=$clean[array_search($mid,array_column($clean,'miembroId'),true)];if(netx_presentation_status($saved)!==netx_presentation_status($before)||$saved['tema']!==$before['tema'])json_out(['success'=>false,'message'=>'La rotación o edición no puede reemplazar resultados de ponencias.'],409);
  if(netx_presentation_status($before)==='Realizada'&&($fecha!==$old['fecha']||$inicio!==substr($old['hora_inicio'],0,5)))json_out(['success'=>false,'message'=>'No puedes cambiar fecha u hora de una reunión con ponencias realizadas.'],409);
 }
 if(count($clean)!==$limit) json_out(['success'=>false,'message'=>'No hay suficientes socios activos para completar las presentaciones. Registra socios antes de programar.'],422);
 $space=netx_capacity(array_replace($previous,['id'=>$id,'fecha'=>$fecha,'capacidad'=>$capacity]));if($space['sociosReservados']+$space['invitados']>$capacity)json_out(['success'=>false,'message'=>'La capacidad no puede ser menor que los lugares reservados para socios e invitados.'],422);
 $previous=array_replace($previous,['ordenDelDia'=>$agenda,'duracionesAgenda'=>$agendaTimes,'capacitacion'=>$cap,'ponentesPrincipales'=>$clean,'presentacionesObjetivo'=>$limit,'capacidad'=>$capacity]);
 if($old) $db->prepare('UPDATE reuniones SET fecha=?,hora_inicio=?,hora_fin=?,sede=?,estado=?,datos=? WHERE id=?')->execute([$fecha,$inicio,$fin,$sede,$estado,json_encode($previous,JSON_UNESCAPED_UNICODE),$id]);
 else { $db->prepare('INSERT INTO reuniones(fecha,hora_inicio,hora_fin,sede,estado,datos) VALUES(?,?,?,?,?,?)')->execute([$fecha,$inicio,$fin,$sede,$estado,json_encode($previous,JSON_UNESCAPED_UNICODE)]);$id=(int)$db->lastInsertId(); }
 $db->commit();
}
json_out(['success'=>true,'id'=>$id],$old?200:201);
