<?php
declare(strict_types=1);
require_once __DIR__.'/domain.php';
require_once __DIR__.'/config/web.php';

function netx_admin(array $u): bool {return in_array($u['rolClave']??'', ['administrador','administrador_general'],true);}
function netx_directiva(array $u): bool {return netx_admin($u)||($u['rolClave']??'')==='presidente';}
function netx_external(array $u): bool {return in_array($u['rolClave']??'',['invitado','prospecto'],true);}
function netx_date(mixed $v,string $name='fecha'): string {
 $s=is_string($v)?$v:'';$d=DateTimeImmutable::createFromFormat('!Y-m-d',$s);
 if(!$d||$d->format('Y-m-d')!==$s) json_out(['success'=>false,'message'=>"Revisa $name."],422);return $s;
}
function netx_cents(mixed $v): int {
 if(!is_scalar($v)||!preg_match('/^\d{1,10}(?:\.\d{1,2})?$/',(string)$v)) json_out(['success'=>false,'message'=>'Importe inválido: usa pesos positivos con máximo dos decimales.'],422);
 [$whole,$part]=array_pad(explode('.',(string)$v),2,'');$n=(int)$whole*100+(int)str_pad($part,2,'0');
 if($n<1||$n>999999999999) json_out(['success'=>false,'message'=>'El importe debe ser de $0.01 a $9,999,999,999.99.'],422);return $n;
}
function netx_canonical(mixed $v): string {
 $sort=function($x) use(&$sort){if(is_array($x)){if(!array_is_list($x))ksort($x);return array_map($sort,$x);}return $x;};
 return json_encode($sort($v),JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR);
}
function netx_audit(string $action,string $entity,int|string $id,array $data=[],?int $uid=null): void {
 $db=netx_db();$own=!$db->inTransaction();if($own)$db->beginTransaction();
 try {
  $prev=$db->query('SELECT hash FROM auditoria_cabeza WHERE id=1 FOR UPDATE')->fetchColumn();
  $date=date('c');$uid??=netx_current_user()['id']??null;
  $record=['usuario_id'=>$uid,'accion'=>$action,'entidad'=>$entity,'entidad_id'=>(string)$id,'datos'=>$data,'fecha'=>$date,'anterior'=>$prev];
  $hash=hash('sha256',netx_canonical($record));
  $db->prepare('INSERT INTO auditoria(usuario_id,accion,entidad,entidad_id,datos,fecha,anterior,hash) VALUES(?,?,?,?,?,?,?,?)')->execute([$uid,$action,$entity,(string)$id,netx_canonical($data),$date,$prev,$hash]);
  $db->prepare('UPDATE auditoria_cabeza SET hash=? WHERE id=1')->execute([$hash]);if($own)$db->commit();
 } catch(Throwable $e){if($own&&$db->inTransaction())$db->rollBack();throw $e;}
}
function netx_notice(int $uid,string $category,string $text,string $href,string $key): void {
 $db=netx_db();$st=$db->prepare('SELECT correo FROM usuarios WHERE id_usuario=? AND (activo=1 OR ?=1)');$st->execute([$uid,$category==='cumplimiento'?1:0]);$email=$st->fetchColumn();if(!$email)return;
 $st=$db->prepare('SELECT datos FROM preferencias_notificacion WHERE usuario_id=?');$st->execute([$uid]);$prefs=json_decode($st->fetchColumn()?:'{}',true);
 if(($prefs[$category]['interno']??true)===false&&($prefs[$category]['correo']??true)===false)return;
 $st=$db->prepare('INSERT IGNORE INTO notificaciones(usuario_id,categoria,texto,href,clave,leida) VALUES(?,?,?,?,?,?)');$st->execute([$uid,$category,$text,$href,$key,($prefs[$category]['interno']??true)?0:1]);
 if(!$st->rowCount()||($prefs[$category]['correo']??true)===false)return;
 $id=(int)$db->lastInsertId();$mode=(string)env('MAIL_TRANSPORT','local');
 $db->prepare('INSERT INTO correo_salida(notificacion_id,destinatario,asunto,cuerpo,estado) VALUES(?,?,?,?,?)')->execute([$id,$email,'NETX · '.ucfirst($category),$text."\n\nAbre NETX y consulta: ".netx_app_link($href),$mode==='local'?'Local':'Pendiente']);
}
function netx_notify_member(int $mid,string $category,string $text,string $href,string $key): void {
 $st=netx_db()->prepare('SELECT id_usuario FROM miembros WHERE id_miembro=?');$st->execute([$mid]);$uid=$st->fetchColumn();if($uid)netx_notice((int)$uid,$category,$text,$href,$key);
}
function netx_managers(string $category,string $text,string $href,string $key): void {
 foreach(netx_db()->query("SELECT u.id_usuario FROM usuarios u JOIN roles r ON r.id_rol=u.id_rol WHERE u.activo=1 AND r.nombre IN ('administrador','administrador_general','presidente')") as $r)netx_notice((int)$r['id_usuario'],$category,$text,$href,$key);
}
function netx_charge_rows(?int $mid=null): array {
 $sql="SELECT c.*,m.nombre miembro,COALESCE((SELECT SUM(p.importe_centavos) FROM pagos p WHERE p.cargo_id=c.id AND p.anulado=0),0) pagado_centavos FROM cargos c JOIN miembros m ON m.id_miembro=c.miembro_id";
 $st=netx_db()->prepare($sql.($mid!==null?' WHERE c.miembro_id=?':'').' ORDER BY c.vencimiento DESC,c.id DESC');$st->execute($mid!==null?[$mid]:[]);
 return array_map(function($r){foreach(['id','concepto_id','miembro_id','importe_centavos','pagado_centavos'] as $k)$r[$k]=(int)$r[$k];$r['anulado']=(bool)$r['anulado'];$r['saldo_centavos']=$r['anulado']?0:max(0,$r['importe_centavos']-$r['pagado_centavos']);return $r;},$st->fetchAll());
}
function netx_visits(array $u): array {
 $all=netx_admin($u)||in_array($u['rolClave'],['presidente','coordinador'],true);
 $st=netx_db()->prepare('SELECT v.*,m.nombre anfitrion,r.fecha,r.sede FROM visitas v JOIN miembros m ON m.id_miembro=v.anfitrion_id JOIN reuniones r ON r.id=v.reunion_id'.($all?'':' WHERE v.anfitrion_id=? OR v.email=? OR v.miembro_convertido_id=?').' ORDER BY r.fecha DESC,v.id DESC');
 $st->execute($all?[]:[(int)($u['idMiembro']??0),$u['email'],(int)($u['idMiembro']??0)]);
 return array_map(function($r){foreach(['id','reunion_id','anfitrion_id'] as $k)$r[$k]=(int)$r[$k];return $r;},$st->fetchAll());
}
function netx_capacity(array $m): array {
 $db=netx_db();$st=$db->prepare("SELECT COUNT(*) FROM miembros WHERE activo=1 AND COALESCE(fecha_ingreso,'1900-01-01')<=?");$st->execute([$m['fecha']]);$members=(int)$st->fetchColumn();
 $st=$db->prepare("SELECT COUNT(*) FROM visitas v LEFT JOIN miembros m ON m.id_miembro=v.miembro_convertido_id WHERE v.reunion_id=? AND v.estado<>'Cancelado' AND NOT (v.estado='Convertido' AND COALESCE(m.activo,0)=1 AND COALESCE(m.fecha_ingreso,'1900-01-01')<=?)");$st->execute([$m['id'],$m['fecha']]);$visits=(int)$st->fetchColumn()+count($m['invitados']??[]);
 $capacity=(int)($m['capacidad']??netx_rules()['capacidadLugar']??40);
 return ['capacidad'=>$capacity,'sociosReservados'=>$members,'invitados'=>$visits,'disponibles'=>max(0,$capacity-$members-$visits)];
}
function netx_api_event(array $response,int $status): void {
 if($status>=400||($_SERVER['REQUEST_METHOD']??'GET')==='GET')return;
 $db=netx_db();$file=basename($_SERVER['SCRIPT_NAME']??'');$u=netx_current_user();if(!$u)return;
 $body=json_decode(file_get_contents('php://input')?:'{}',true);if(!is_array($body))$body=[];
 $safe=array_intersect_key($body,array_flip(['action','id','reunionId','estado','tipo']));
 netx_audit($_SERVER['REQUEST_METHOD'].' '.$file,'api',(string)($response['id']??$body['id']??$body['reunionId']??''),$safe);
 if($file==='referrals.php'&&isset($response['referido'])) {
  $r=$response['referido'];netx_notify_member((int)$r['receptorId'],'referidos','Referido #'.$r['id'].' · '.$r['prospectoEmpresa'].' · '.$r['estado'],'referidos.html','referido:'.$r['id'].':'.$r['estado']);
  if($r['estado']==='Ganado')netx_notify_member((int)$r['generadorId'],'negocios','Tu referido #'.$r['id'].' se cerró como Ganado.','referidos.html?ver=ganados','ganado:'.$r['id']);
 }
 if($file==='attendance.php') {
  $rid=(int)($body['reunionId']??0);if($_SERVER['REQUEST_METHOD']==='POST')netx_managers('asistencia',$u['nombre'].' envió su asistencia para la reunión #'.$rid,'reuniones.html?id='.$rid,'asistencia:'.$rid.':'.$u['id'].':'.date('YmdHi'));
  elseif(isset($body['miembroId'])&&($body['action']??'')!=='pitch')netx_notify_member((int)$body['miembroId'],'asistencia','Tu asistencia para la reunión #'.$rid.' quedó '.($body['estado']??'actualizada').'.','reuniones.html?id='.$rid,'asistencia-validada:'.$rid.':'.$body['miembroId'].':'.($body['estado']??''));
 }
}
function netx_assert_capacity(): void {
 foreach(netx_db()->query("SELECT * FROM reuniones WHERE estado<>'Finalizada' AND fecha>=CURDATE() ORDER BY id FOR UPDATE") as $r){
  $m=array_replace(json_decode($r['datos'],true),['id'=>(int)$r['id'],'fecha'=>$r['fecha']]);$c=netx_capacity($m);
  if($c['sociosReservados']+$c['invitados']>$c['capacidad'])json_out(['success'=>false,'message'=>'La reunión #'.$r['id'].' no tiene espacio para más socios activos. Ajusta el cupo de la sede o cancela una invitación antes de activar/incorporar.'],409);
 }
}
function netx_reminders(): int {
 $db=netx_db();$before=(int)$db->query('SELECT COUNT(*) FROM notificaciones')->fetchColumn();$day=date('Y-m-d');$end=date('Y-m-d',strtotime('+'.(int)(netx_rules()['diasRecordatorio']??1).' days'));
 foreach(netx_meetings() as $m)if($m['estado']!=='Finalizada'&&$m['fecha']>=$day&&$m['fecha']<=$end){
  foreach(netx_members() as $member)if($member['estatus']==='Activo')netx_notify_member($member['id'],'reuniones','Reunión #'.$m['id'].' · '.$m['fecha'].' '.$m['horaInicio'].' · '.$m['sede'],'reuniones.html?id='.$m['id'],'recordatorio-reunion:'.$m['id'].':'.$day);
  foreach($m['ponentesPrincipales']??[] as $s)if(netx_presentation_status($s)==='Pendiente')netx_notify_member((int)$s['miembroId'],'presentaciones','Tienes presentación en la reunión #'.$m['id'].' · '.$m['fecha'].' · '.$s['tema'],'reuniones.html?id='.$m['id'],'recordatorio-ponente:'.$m['id'].':'.$s['miembroId'].':'.$day);
 }
 foreach(netx_charge_rows() as $c)if($c['saldo_centavos']>0&&$c['vencimiento']<=$end)netx_notify_member($c['miembro_id'],'cuotas','Cargo #'.$c['id'].' · '.$c['concepto_nombre'].' · saldo $'.number_format($c['saldo_centavos']/100,2).' MXN · vence '.$c['vencimiento'],'finanzas.html','recordatorio-cargo:'.$c['id'].':'.$day);
 $monday=date('Y-m-d',strtotime('monday this week'));$counts=[];foreach(netx_referrals() as $r)if(substr($r['fechaRegistro'],0,10)>=$monday)$counts[$r['generadorId']]=($counts[$r['generadorId']]??0)+1;
 foreach(netx_members() as $m)if($m['estatus']==='Activo'&&($counts[$m['id']]??0)<netx_rules()['cuotaReferidosSemanal'])netx_notify_member($m['id'],'referidos','Avance semanal: '.($counts[$m['id']]??0).' de '.netx_rules()['cuotaReferidosSemanal'].' referidos.','referidos.html','recordatorio-cuota:'.$m['id'].':'.$day);
 $owner=$db->query("SELECT u.id_usuario FROM usuarios u JOIN roles r ON r.id_rol=u.id_rol WHERE u.activo=1 AND r.nombre IN ('administrador','administrador_general') ORDER BY u.id_usuario LIMIT 1")->fetchColumn();if($owner)netx_evaluate_compliance((int)$owner);
 return (int)$db->query('SELECT COUNT(*) FROM notificaciones')->fetchColumn()-$before;
}

function netx_evaluate_compliance(int $responsible): int {
 $db=netx_db();$u=['id'=>$responsible];$levels=['Advertencia','Sanción','Suspensión','Baja propuesta'];$rules=netx_rules();$policy=$rules['politicaSanciones']??['faltas'=>array_map(fn($n)=>$rules['inasistenciasPermitidas']+$n,[1,2,3,4]),'diasAdeudo'=>[1,15,30,60]];
 $own=!$db->inTransaction();if($own)$db->beginTransaction();
 try{

 $charges=netx_charge_rows();$debt=[];foreach($charges as $c)if($c['saldo_centavos']>0&&$c['vencimiento']<date('Y-m-d')){$days=(int)(new DateTimeImmutable($c['vencimiento']))->diff(new DateTimeImmutable('today'))->days;$debt[$c['miembro_id']]=max($debt[$c['miembro_id']]??0,$days);}
 $created=0;foreach(netx_members() as $m)if($m['estatus']!=='Baja')foreach(['faltas'=>$m['faltasSinSuplente'],'diasAdeudo'=>$debt[$m['id']]??0] as $rule=>$value){
  foreach($policy[$rule] as $i=>$threshold)if($value>=$threshold){
   $reason=$rule==='faltas'?"$value inasistencias sin presencia/suplencia confirmada en sesiones finalizadas de últimos doce meses.":"Adeudo vencido con $value días de antigüedad.";
   $evidence='Evaluación '.date('Y-m-d H:i:s').'; umbral '.$threshold.'; '.$reason;
   $key='automatico:'.$m['id'].':'.$rule.':'.$i.':'.date('Y-m');$st=$db->prepare('INSERT IGNORE INTO incidencias(miembro_id,regla,nivel,motivo,evidencia,responsable_id,clave) VALUES(?,?,?,?,?,?,?)');$st->execute([$m['id'],$rule,$levels[$i],$reason,$evidence,$u['id'],$key]);
   if($st->rowCount()){$iid=(int)$db->lastInsertId();$created++;netx_audit('Proponer sanción','incidencias',$iid,['nivel'=>$levels[$i],'regla'=>$rule,'valor'=>$value]);netx_notify_member($m['id'],'cumplimiento','Se abrió una incidencia de '.$levels[$i].'. La directiva revisará la evidencia.','cumplimiento.html','incidencia:'.$iid);netx_managers('cumplimiento','Revisar '.$levels[$i].' para '.$m['nombre'],'cumplimiento.html','incidencia-directiva:'.$iid);}
  }
 }

 if($own)$db->commit();return $created;
 }catch(Throwable $e){if($own&&$db->inTransaction())$db->rollBack();throw $e;}
}
