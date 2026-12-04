<?php
declare(strict_types=1);
require_once __DIR__.'/_bootstrap.php';$u=netx_require_login();if(netx_external($u))json_out(['success'=>false,'message'=>'Acceso no permitido.'],403);$db=netx_db();$manage=netx_directiva($u);
$rules=netx_rules();$defaults=['faltas'=>array_map(fn($n)=>$rules['inasistenciasPermitidas']+$n,[1,2,3,4]),'diasAdeudo'=>[1,15,30,60]];$policy=$rules['politicaSanciones']??$defaults;
if($_SERVER['REQUEST_METHOD']==='GET'){
 $st=$db->prepare('SELECT i.*,m.nombre miembro,u.nombre responsable,r.nombre resueltoPor FROM incidencias i JOIN miembros m ON m.id_miembro=i.miembro_id JOIN usuarios u ON u.id_usuario=i.responsable_id LEFT JOIN usuarios r ON r.id_usuario=i.resuelto_por'.($manage?'':' WHERE i.miembro_id=?').' ORDER BY i.id DESC');$st->execute($manage?[]:[(int)($u['idMiembro']??0)]);
 json_out(['success'=>true,'incidencias'=>$st->fetchAll(),'politica'=>$policy,'puedeAdministrar'=>$manage]);
}
if($_SERVER['REQUEST_METHOD']!=='POST')json_out(['success'=>false,'message'=>'Método no permitido.'],405);netx_require_role('administrador','presidente');$d=netx_body();$action=netx_field($d,'action',30);$levels=['Advertencia','Sanción','Suspensión','Baja propuesta'];$db->beginTransaction();$db->query('SELECT id FROM configuracion_capitulo WHERE id=1 FOR UPDATE')->fetch();
if($action==='politica'){
 $clean=[];foreach(['faltas','diasAdeudo'] as $key){$v=$d[$key]??[];if(!is_array($v)||count($v)!==4)json_out(['success'=>false,'message'=>'Cada escalera necesita cuatro umbrales.'],422);$last=0;foreach($v as $x){$n=netx_int($x,1,1000,$key);if($n<=$last)json_out(['success'=>false,'message'=>'Los umbrales deben aumentar en cada nivel.'],422);$last=$n;$clean[$key][]=$n;}}
 if($clean['faltas'][0]<=netx_rules()['inasistenciasPermitidas'])json_out(['success'=>false,'message'=>'La advertencia debe comenzar después de las inasistencias permitidas.'],422);
 netx_require_role('administrador');$row=$db->query('SELECT datos FROM configuracion_capitulo WHERE id=1 FOR UPDATE')->fetchColumn();$cfg=json_decode($row?:'{}',true);$cfg['politicaSanciones']=$clean;$db->prepare('UPDATE configuracion_capitulo SET datos=? WHERE id=1')->execute([json_encode($cfg,JSON_UNESCAPED_UNICODE)]);netx_audit('Configurar sanciones','reglas',1,$clean);
}elseif($action==='evaluar'){
 $created=netx_evaluate_compliance((int)$u['id']);
}elseif($action==='crear'){
 $mid=netx_int($d['miembroId']??null,1,PHP_INT_MAX,'miembro');$st=$db->prepare('SELECT id_miembro FROM miembros WHERE id_miembro=?');$st->execute([$mid]);if(!$st->fetchColumn())json_out(['success'=>false,'message'=>'Socio inexistente.'],404);
 $level=netx_field($d,'nivel',30);if(!in_array($level,$levels,true))json_out(['success'=>false,'message'=>'Nivel inválido.'],422);
 $db->prepare('INSERT INTO incidencias(miembro_id,regla,nivel,motivo,evidencia,responsable_id,clave) VALUES(?,?,?,?,?,?,?)')->execute([$mid,netx_field($d,'regla',100),$level,netx_field($d,'motivo',1000),netx_field($d,'evidencia',2000),$u['id'],'manual:'.bin2hex(random_bytes(16))]);$id=(int)$db->lastInsertId();netx_audit('Abrir incidencia','incidencias',$id,['miembro_id'=>$mid,'nivel'=>$level]);netx_notify_member($mid,'cumplimiento','Se abrió una incidencia: '.$level,'cumplimiento.html','incidencia:'.$id);
}elseif($action==='resolver'){
 $id=netx_int($d['id']??null,1,PHP_INT_MAX,'incidencia');$state=netx_field($d,'estado',20);$reason=netx_field($d,'resolucion',1000);$st=$db->prepare('SELECT * FROM incidencias WHERE id=? FOR UPDATE');$st->execute([$id]);$i=$st->fetch();if(!$i)json_out(['success'=>false,'message'=>'Incidencia inexistente.'],404);
 if(!in_array($state,['Aplicada','Resuelta','Revocada'],true)||in_array($i['estado'],['Resuelta','Revocada'],true)||($i['estado']==='Aplicada'&&$state==='Aplicada'))json_out(['success'=>false,'message'=>'La incidencia ya fue resuelta o esa transición no procede.'],409);
 $status=null;if($state==='Aplicada')$status=match($i['nivel']){'Suspensión'=>'Suspendido','Baja propuesta'=>'Baja',default=>null};
 if($state==='Revocada'&&$i['estado']==='Aplicada'&&in_array($i['nivel'],['Suspensión','Baja propuesta'],true)){
  $st=$db->prepare("SELECT COUNT(*) FROM incidencias WHERE miembro_id=? AND id<>? AND estado='Aplicada' AND nivel IN ('Suspensión','Baja propuesta')");$st->execute([$i['miembro_id'],$id]);if(!$st->fetchColumn())$status='Activo';
 }
 if($status!==null){
  $st=$db->prepare('SELECT id_usuario FROM miembros WHERE id_miembro=? FOR UPDATE');$st->execute([$i['miembro_id']]);$uid=$st->fetchColumn();if($uid&&(int)$uid===(int)$u['id'])json_out(['success'=>false,'message'=>'No puedes suspender ni dar de baja tu propia cuenta.'],422);
  try{$db->prepare('UPDATE miembros SET estatus=?,activo=? WHERE id_miembro=?')->execute([$status,$status==='Activo'?1:0,$i['miembro_id']]);if($uid)$db->prepare('UPDATE usuarios SET activo=? WHERE id_usuario=?')->execute([$status==='Activo'?1:0,$uid]);}
  catch(PDOException $e){if($e->getCode()==='23000')json_out(['success'=>false,'message'=>'El giro está ocupado. Resuelve la exclusividad antes de reactivar.'],409);throw $e;}
 }
 if($status==='Activo')netx_assert_capacity();$db->prepare('UPDATE incidencias SET estado=?,resolucion=?,resuelto_por=?,resuelto=CURRENT_TIMESTAMP WHERE id=?')->execute([$state,$reason,$u['id'],$id]);netx_audit('Resolver incidencia','incidencias',$id,['estado'=>$state,'resolucion'=>$reason,'estatus_miembro'=>$status]);netx_notify_member((int)$i['miembro_id'],'cumplimiento','Incidencia #'.$id.' · '.$state.' · '.$reason,'cumplimiento.html','resolucion:'.$id.':'.$state);
}else json_out(['success'=>false,'message'=>'Acción desconocida.'],422);
$db->commit();json_out(['success'=>true,'creadas'=>$created??0]);
