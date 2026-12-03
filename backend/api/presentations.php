<?php
declare(strict_types=1);
require_once __DIR__.'/_bootstrap.php';
require_once __DIR__.'/../domain.php';
netx_require_login();
if($_SERVER['REQUEST_METHOD']!=='POST') json_out(['success'=>false,'message'=>'Método no permitido.'],405);
$user=netx_require_role('administrador','coordinador');
$data=netx_body();
if(($data['action']??'')==='estado'){
 $id=netx_int($data['id']??null,1,PHP_INT_MAX,'reunión');$mid=netx_int($data['miembroId']??null,1,PHP_INT_MAX,'ponente');
 $status=netx_field($data,'estado',20);$expected=netx_field($data,'estadoAnterior',20);$reason=netx_field($data,'motivo',1000,false);
 if(!in_array($status,NETX_PONENCIA_ESTADOS,true)||!in_array($expected,NETX_PONENCIA_ESTADOS,true))json_out(['success'=>false,'message'=>'Resultado de ponencia inválido.'],422);
 $db=netx_db();$db->beginTransaction();$db->query('SELECT id FROM configuracion_capitulo WHERE id=1 FOR UPDATE')->fetch();
 $st=$db->prepare('SELECT * FROM reuniones WHERE id=? FOR UPDATE');$st->execute([$id]);$meeting=$st->fetch();if(!$meeting)json_out(['success'=>false,'message'=>'Reunión no encontrada.'],404);
 if($meeting['estado']==='Finalizada'&&!netx_admin($user))json_out(['success'=>false,'message'=>'Solo administración puede confirmar o corregir resultados de una reunión finalizada.'],403);
 $value=json_decode($meeting['datos'],true);$index=array_search($mid,array_column($value['ponentesPrincipales']??[],'miembroId'),true);if($index===false)json_out(['success'=>false,'message'=>'El socio no tiene una ponencia asignada en esa reunión.'],404);
 $speaker=netx_presentation($value['ponentesPrincipales'][$index],(int)netx_rules()['duracionPresentacionMinutos']);$before=netx_presentation_status($speaker);
 if($status===$before){$db->commit();json_out(['success'=>true,'id'=>$id,'repetido'=>true]);}
 if($expected!==$before)json_out(['success'=>false,'message'=>'El resultado cambió en otra sesión. Recarga antes de registrar tu decisión.'],409);
 if($before==='Realizada'&&!netx_admin($user))json_out(['success'=>false,'message'=>'Solo administración puede corregir una ponencia ya confirmada.'],403);
 if($status==='Realizada'&&($meeting['estado']==='Programada'||$meeting['fecha']>date('Y-m-d')))json_out(['success'=>false,'message'=>'Solo se confirma una ponencia realizada en una reunión iniciada y cuya fecha no sea futura.'],409);
 if(($status!=='Realizada'||$before!=='Pendiente'||$meeting['estado']==='Finalizada')&&$reason==='')json_out(['success'=>false,'message'=>'Indica el motivo de la cancelación, corrección o confirmación de una reunión cerrada.'],422);
 $speaker=array_replace($speaker,['estadoPonencia'=>$status,'fechaRealizacion'=>$status==='Realizada'?$meeting['fecha']:null,'fechaConfirmacion'=>date('Y-m-d H:i:s'),'confirmadoPor'=>(int)$user['id'],'confirmadoPorNombre'=>$user['nombre'],'observacionesPonencia'=>$reason]);
 $value['ponentesPrincipales'][$index]=$speaker;
 $db->prepare('UPDATE reuniones SET datos=? WHERE id=?')->execute([json_encode($value,JSON_UNESCAPED_UNICODE),$id]);
 netx_audit('Registrar resultado de ponencia','reuniones',$id,['miembro_id'=>$mid,'anterior'=>$before,'estado'=>$status,'motivo'=>$reason]);
 netx_notify_member($mid,'presentaciones','Tu ponencia de la reunión #'.$id.' quedó '.$status.'.','reuniones.html?id='.$id,'ponencia:'.$id.':'.$mid.':'.$status.':'.bin2hex(random_bytes(5)));
 $db->commit();json_out(['success'=>true,'id'=>$id]);
}
$source=netx_int($data['id']??null,1,PHP_INT_MAX,'reunión origen');$target=netx_int($data['destinoId']??null,1,PHP_INT_MAX,'reunión destino');
$member=netx_int($data['miembroId']??null,1,PHP_INT_MAX,'ponente');$replacement=netx_int($data['reemplazoId']??null,1,PHP_INT_MAX,'ponente de intercambio');
if($source===$target||$member===$replacement) json_out(['success'=>false,'message'=>'Selecciona otra reunión y otro ponente para intercambiar los turnos.'],422);
$db=netx_db();$db->beginTransaction();$db->query('SELECT id FROM configuracion_capitulo WHERE id=1 FOR UPDATE')->fetch();
$active=$db->prepare('SELECT COUNT(*) FROM miembros WHERE id_miembro IN (?,?) AND activo=1');$active->execute([$member,$replacement]);if((int)$active->fetchColumn()!==2) json_out(['success'=>false,'message'=>'Ambos ponentes deben ser socios activos.'],422);
$st=$db->prepare('SELECT * FROM reuniones WHERE id IN (?,?) ORDER BY id FOR UPDATE');$st->execute([$source,$target]);$rows=[];
foreach($st as $row) $rows[(int)$row['id']]=$row;
if(count($rows)!==2) json_out(['success'=>false,'message'=>'Una reunión ya no está disponible.'],404);
foreach($rows as $row) if($row['estado']==='Finalizada') json_out(['success'=>false,'message'=>'No se puede alterar el historial de una reunión finalizada.'],409);
$a=json_decode($rows[$source]['datos'],true);$b=json_decode($rows[$target]['datos'],true);
$ai=array_search($member,array_column($a['ponentesPrincipales']??[],'miembroId'),true);$bi=array_search($replacement,array_column($b['ponentesPrincipales']??[],'miembroId'),true);
if($ai===false||$bi===false||in_array($replacement,array_column($a['ponentesPrincipales'],'miembroId'),true)||in_array($member,array_column($b['ponentesPrincipales'],'miembroId'),true)) json_out(['success'=>false,'message'=>'Los turnos cambiaron o generarían un ponente repetido. Recarga el historial.'],409);
if(netx_presentation_status($a['ponentesPrincipales'][$ai])!=='Pendiente'||netx_presentation_status($b['ponentesPrincipales'][$bi])!=='Pendiente')json_out(['success'=>false,'message'=>'Solo se reprograman ponencias pendientes; no se mueve una realizada o cancelada.'],409);
[$a['ponentesPrincipales'][$ai],$b['ponentesPrincipales'][$bi]]=[$b['ponentesPrincipales'][$bi],$a['ponentesPrincipales'][$ai]];
$entry=['fecha'=>date('Y-m-d H:i:s'),'origenId'=>$source,'destinoId'=>$target,'miembroId'=>$member,'reemplazoId'=>$replacement];
foreach([$source=>$a,$target=>$b] as $id=>$value) {$value['reprogramaciones'][]=$entry;$db->prepare('UPDATE reuniones SET datos=? WHERE id=?')->execute([json_encode($value,JSON_UNESCAPED_UNICODE),$id]);}
$db->commit();json_out(['success'=>true,'message'=>'Turnos intercambiados; ambas reuniones conservan sus presentaciones.']);
