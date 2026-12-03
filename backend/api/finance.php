<?php
declare(strict_types=1);
require_once __DIR__.'/_bootstrap.php';
$u=netx_require_login();if(netx_external($u))json_out(['success'=>false,'message'=>'No tienes acceso a finanzas.'],403);
$db=netx_db();$method=$_SERVER['REQUEST_METHOD'];
if($method==='GET') {
 $mid=netx_admin($u)?null:(int)($u['idMiembro']??0);$charges=netx_charge_rows($mid);
 $sql='SELECT p.*,m.nombre miembro,c.concepto_nombre FROM pagos p JOIN cargos c ON c.id=p.cargo_id JOIN miembros m ON m.id_miembro=c.miembro_id'.($mid!==null?' WHERE c.miembro_id=?':'').' ORDER BY p.id DESC';$st=$db->prepare($sql);$st->execute($mid!==null?[$mid]:[]);
 $totals=['cargos_centavos'=>0,'pagos_centavos'=>0,'saldo_centavos'=>0,'vencido_centavos'=>0];
 foreach($charges as $c)if(!$c['anulado']){$totals['cargos_centavos']+=$c['importe_centavos'];$totals['pagos_centavos']+=$c['pagado_centavos'];$totals['saldo_centavos']+=$c['saldo_centavos'];if($c['vencimiento']<date('Y-m-d'))$totals['vencido_centavos']+=$c['saldo_centavos'];}
 json_out(['success'=>true,'conceptos'=>$db->query('SELECT * FROM conceptos_cuota ORDER BY id DESC')->fetchAll(),'cargos'=>$charges,'pagos'=>$st->fetchAll(),'totales'=>$totals,'puedeAdministrar'=>netx_admin($u)]);
}
if($method!=='POST')json_out(['success'=>false,'message'=>'Método no permitido.'],405);
netx_require_role('administrador');$d=netx_body();$action=netx_field($d,'action',30);$id=(int)($d['id']??0);
try {
 $db->beginTransaction();
 if($action==='concepto') {
  $name=netx_field($d,'nombre',150);$period=netx_field($d,'periodicidad',20);if(!in_array($period,['Eventual','Semanal','Mensual','Anual'],true))json_out(['success'=>false,'message'=>'Periodicidad inválida.'],422);
  $amount=netx_cents($d['importe']??null);$start=netx_date($d['inicio']??null,'inicio de vigencia');$end=empty($d['fin'])?null:netx_date($d['fin']);if($end!==null&&$end<$start)json_out(['success'=>false,'message'=>'La vigencia final debe ser posterior al inicio.'],422);
  if($id){$st=$db->prepare('SELECT id FROM conceptos_cuota WHERE id=? FOR UPDATE');$st->execute([$id]);if(!$st->fetchColumn())json_out(['success'=>false,'message'=>'Concepto no encontrado.'],404);$db->prepare('UPDATE conceptos_cuota SET nombre=?,periodicidad=?,importe_centavos=?,inicio=?,fin=?,activo=? WHERE id=?')->execute([$name,$period,$amount,$start,$end,($d['activo']??true)?1:0,$id]);}
  else{$db->prepare('INSERT INTO conceptos_cuota(nombre,periodicidad,importe_centavos,inicio,fin) VALUES(?,?,?,?,?)')->execute([$name,$period,$amount,$start,$end]);$id=(int)$db->lastInsertId();}
  netx_audit('Guardar concepto','conceptos_cuota',$id,['nombre'=>$name,'importe_centavos'=>$amount,'periodicidad'=>$period]);
 }elseif($action==='cargo'){
  $concept=netx_int($d['conceptoId']??null,1,PHP_INT_MAX,'concepto');$mid=netx_int($d['miembroId']??null,1,PHP_INT_MAX,'miembro');$due=netx_date($d['vencimiento']??null,'vencimiento');$period=netx_field($d,'periodo',30);
  $st=$db->prepare('SELECT * FROM conceptos_cuota WHERE id=? FOR UPDATE');$st->execute([$concept]);$c=$st->fetch();
  if(!$c||!$c['activo']||$due<$c['inicio']||($c['fin']&&$due>$c['fin']))json_out(['success'=>false,'message'=>'El concepto no está activo o el vencimiento está fuera de su vigencia.'],422);
  $patterns=['Mensual'=>'/^\d{4}-(0[1-9]|1[0-2])$/','Anual'=>'/^\d{4}$/','Semanal'=>'/^\d{4}-W(0[1-9]|[1-4]\d|5[0-3])$/','Eventual'=>'/^[A-Za-z0-9._-]{1,30}$/'];
  if(!preg_match($patterns[$c['periodicidad']],$period))json_out(['success'=>false,'message'=>'Periodo inválido. Mensual: AAAA-MM; anual: AAAA; semanal: AAAA-W01; eventual: identificador del evento.'],422);
  $st=$db->prepare('SELECT id_miembro FROM miembros WHERE id_miembro=? AND activo=1');$st->execute([$mid]);if(!$st->fetchColumn())json_out(['success'=>false,'message'=>'Socio inactivo o inexistente.'],422);
  $db->prepare('INSERT INTO cargos(concepto_id,miembro_id,concepto_nombre,periodo,importe_centavos,vencimiento) VALUES(?,?,?,?,?,?)')->execute([$concept,$mid,$c['nombre'],$period,$c['importe_centavos'],$due]);$id=(int)$db->lastInsertId();
  netx_audit('Emitir cargo','cargos',$id,['miembro_id'=>$mid,'importe_centavos'=>(int)$c['importe_centavos'],'periodo'=>$period]);
  netx_notify_member($mid,'cuotas','Nuevo cargo #'.$id.' · '.$c['nombre'].' · vence '.$due,'finanzas.html','cargo:'.$id);
 }elseif($action==='pago'){
  $charge=netx_int($d['cargoId']??null,1,PHP_INT_MAX,'cargo');$amount=netx_cents($d['importe']??null);$date=netx_date($d['fecha']??null);if($date>date('Y-m-d'))json_out(['success'=>false,'message'=>'No se puede registrar un pago futuro.'],422);
  $method=netx_field($d,'metodo',30);if(!in_array($method,['Efectivo','Transferencia'],true))json_out(['success'=>false,'message'=>'Método de pago inválido.'],422);
  $ref=netx_field($d,'referencia',150);$key=netx_field($d,'clave',80);if(strlen($key)<16)json_out(['success'=>false,'message'=>'Falta el identificador único del pago.'],422);
  $st=$db->prepare('SELECT * FROM cargos WHERE id=? FOR UPDATE');$st->execute([$charge]);$c=$st->fetch();if(!$c||$c['anulado'])json_out(['success'=>false,'message'=>'Cargo no disponible.'],404);
  $st=$db->prepare('SELECT * FROM pagos WHERE clave=?');$st->execute([$key]);$previous=$st->fetch();
  if($previous){if((int)$previous['cargo_id']!==$charge||(int)$previous['importe_centavos']!==$amount||$previous['metodo']!==$method||$previous['referencia']!==$ref||$previous['fecha']!==$date)json_out(['success'=>false,'message'=>'La clave de pago ya se utilizó con otros datos.'],409);$db->commit();json_out(['success'=>true,'id'=>(int)$previous['id'],'repetido'=>true]);}
  $st=$db->prepare('SELECT COALESCE(SUM(importe_centavos),0) FROM pagos WHERE cargo_id=? AND anulado=0');$st->execute([$charge]);$paid=(int)$st->fetchColumn();
  if($amount>(int)$c['importe_centavos']-$paid)json_out(['success'=>false,'message'=>'El pago excede el saldo pendiente del cargo.'],409);
  $db->prepare('INSERT INTO pagos(cargo_id,importe_centavos,fecha,metodo,referencia,responsable_id,clave) VALUES(?,?,?,?,?,?,?)')->execute([$charge,$amount,$date,$method,$ref,$u['id'],$key]);$id=(int)$db->lastInsertId();
  netx_audit('Registrar pago','pagos',$id,['cargo_id'=>$charge,'importe_centavos'=>$amount,'metodo'=>$method,'referencia'=>$ref]);
  netx_notify_member((int)$c['miembro_id'],'cuotas','Pago registrado por $'.number_format($amount/100,2).' MXN al cargo #'.$charge,'finanzas.html','pago:'.$id);
 }elseif(in_array($action,['anularPago','anularCargo'],true)){
  $reason=netx_field($d,'motivo',500);$table=$action==='anularPago'?'pagos':'cargos';
  // Siempre cargo antes de pago: mismo orden de bloqueo que el registro de abonos.
  if($table==='pagos'){$st=$db->prepare('SELECT cargo_id FROM pagos WHERE id=?');$st->execute([$id]);$cid=(int)$st->fetchColumn();}else $cid=$id;
  $st=$db->prepare('SELECT id FROM cargos WHERE id=? FOR UPDATE');$st->execute([$cid]);if(!$st->fetchColumn())json_out(['success'=>false,'message'=>'Registro no encontrado.'],404);
  if($table==='cargos'){$st=$db->prepare('SELECT COUNT(*) FROM pagos WHERE cargo_id=? AND anulado=0');$st->execute([$id]);if($st->fetchColumn())json_out(['success'=>false,'message'=>'Anula primero los pagos asociados al cargo.'],409);}
  $st=$db->prepare("UPDATE $table SET anulado=1,motivo_anulacion=? WHERE id=? AND anulado=0");$st->execute([$reason,$id]);if(!$st->rowCount())json_out(['success'=>false,'message'=>'El registro ya estaba anulado o no existe.'],409);
  netx_audit($action,$table,$id,['motivo'=>$reason]);
 }else json_out(['success'=>false,'message'=>'Acción desconocida.'],422);
 $db->commit();json_out(['success'=>true,'id'=>$id],201);
}catch(PDOException $e){if($db->inTransaction())$db->rollBack();if($e->getCode()==='23000')json_out(['success'=>false,'message'=>'Ya existe ese cargo para el mismo socio, concepto y periodo, o se repitió la clave de pago.'],409);throw $e;}
