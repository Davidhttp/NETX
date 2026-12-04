<?php
declare(strict_types=1);
require_once __DIR__.'/_bootstrap.php';
require_once __DIR__.'/../domain.php';
$user=netx_require_login();
if(!in_array($_SERVER['REQUEST_METHOD'],['POST','PUT'],true)) json_out(['success'=>false,'message'=>'Método no permitido.'],405);
$data=netx_body(); $self=($_GET['profile']??'')==='1';
if(!$self) netx_require_role('administrador');
$id=$self?(int)($user['idMiembro']??0):(int)($data['id']??0);
if($self && !$id) json_out(['success'=>false,'message'=>'La cuenta no tiene una ficha de miembro.'],422);
$db=netx_db(); $old=null;
if($id) { $st=$db->prepare('SELECT m.*,u.correo,u.id_rol,r.nombre AS rol FROM miembros m LEFT JOIN usuarios u ON u.id_usuario=m.id_usuario LEFT JOIN roles r ON r.id_rol=u.id_rol WHERE m.id_miembro=?'); $st->execute([$id]);$old=$st->fetch();if(!$old) json_out(['success'=>false,'message'=>'Miembro no encontrado.'],404); }
$nombre=netx_field($data,'nombre',100); $empresa=netx_field($data,'empresa',150);
$telefono=netx_field($data,'telefono',20,false); $email=netx_field($data,'email',150);
if(!filter_var($email,FILTER_VALIDATE_EMAIL)) json_out(['success'=>false,'message'=>'Correo inválido.'],422);
$category=(int)($old['id_categoria']??0); $rolId=(int)($old['id_rol']??0);
$status=$old['estatus']??'Activo'; $origin=$old['id_referido_por']??null;
$date=$old['fecha_ingreso']??date('Y-m-d');
if(!$self) {
 $giro=netx_field($data,'giro',100);$st=$db->prepare('SELECT id_categoria FROM categorias WHERE nombre=? AND activa=1');$st->execute([$giro]);$category=(int)$st->fetchColumn();
 $rol=str_replace(' ','_',strtolower(netx_field($data,'rol',50)));if(in_array($rol,['invitado','prospecto'],true))json_out(['success'=>false,'message'=>'Las cuentas visitantes se crean en Usuarios; aquí se registran socios.'],422);$st=$db->prepare('SELECT id_rol FROM roles WHERE nombre=?');$st->execute([$rol]);$rolId=(int)$st->fetchColumn();
 $status=netx_field($data,'estatus',20);
 if(!$category||!$rolId||!in_array($status,['Activo','Suspendido','Baja'],true)) json_out(['success'=>false,'message'=>'Giro, rol o estatus inválido.'],422);
 $date=netx_field($data,'fechaIngreso',10);$dt=DateTimeImmutable::createFromFormat('!Y-m-d',$date);
 if(!$dt||$dt->format('Y-m-d')!==$date||$date>date('Y-m-d')) json_out(['success'=>false,'message'=>'Fecha de ingreso inválida.'],422);
  $origin=null; $originName=netx_field($data,'originador',100,false);$originId=(int)($data['originadorId']??0);
  if($originId>0||($originName!==''&&$originName!=='Fundador')) {
  $st=$db->prepare($originId?'SELECT id_miembro FROM miembros WHERE id_miembro=?':'SELECT id_miembro FROM miembros WHERE nombre=?');$st->execute([$originId?:$originName]);$origin=$st->fetchColumn();
  if(!$origin||(int)$origin===$id) json_out(['success'=>false,'message'=>'Originador inválido.'],422);
 }
}
if($id===($user['idMiembro']??null)&&!$self&&($status!=='Activo'||$rolId!==(int)$old['id_rol'])) json_out(['success'=>false,'message'=>'No puedes desactivar tu cuenta ni cambiar tu propio rol.'],422);
$password=netx_field($data,'password',200,false);
if(!$old && strlen($password)<10) json_out(['success'=>false,'message'=>'La contraseña inicial debe tener al menos 10 caracteres.'],422);
if($password!==''&&strlen($password)<10) json_out(['success'=>false,'message'=>'La nueva contraseña debe tener al menos 10 caracteres.'],422);
try {
 $db->beginTransaction();
 $db->query('SELECT id FROM configuracion_capitulo WHERE id=1 FOR UPDATE')->fetch();
 if($old && $old['id_usuario']) {
  $uid=(int)$old['id_usuario'];
  $db->prepare('UPDATE usuarios SET nombre=?,correo=?,id_rol=?,activo=? WHERE id_usuario=?')->execute([$nombre,$email,$rolId,$status==='Activo'?1:0,$uid]);
  if($password!=='') $db->prepare('UPDATE usuarios SET password_hash=? WHERE id_usuario=?')->execute([password_hash($password,PASSWORD_DEFAULT),$uid]);
 } else {
  if(strlen($password)<10) json_out(['success'=>false,'message'=>'Define una contraseña inicial de al menos 10 caracteres.'],422);
  $visitId=(int)($data['invitadoId']??0);$visit=null;
  if($visitId){$st=$db->prepare("SELECT * FROM visitas WHERE id=? AND estado IN ('Prospecto','Asistio','Confirmado','Registrado') FOR UPDATE");$st->execute([$visitId]);$visit=$st->fetch();if(!$visit||strtolower($visit['email'])!==strtolower($email))json_out(['success'=>false,'message'=>'La visita no está disponible o el correo no coincide.'],409);$origin=(int)$visit['anfitrion_id'];}
  $existing=null;if($visit){$st=$db->prepare("SELECT u.id_usuario FROM usuarios u JOIN roles r ON r.id_rol=u.id_rol LEFT JOIN miembros m ON m.id_usuario=u.id_usuario WHERE u.correo=? AND r.nombre IN ('invitado','prospecto') AND m.id_miembro IS NULL FOR UPDATE");$st->execute([$email]);$existing=$st->fetchColumn();}
  if($existing){$uid=(int)$existing;$db->prepare('UPDATE usuarios SET nombre=?,password_hash=?,id_rol=?,activo=? WHERE id_usuario=?')->execute([$nombre,password_hash($password,PASSWORD_DEFAULT),$rolId,$status==='Activo'?1:0,$uid]);}
  else{$db->prepare('INSERT INTO usuarios(nombre,correo,password_hash,id_rol,activo) VALUES(?,?,?,?,?)')->execute([$nombre,$email,password_hash($password,PASSWORD_DEFAULT),$rolId,$status==='Activo'?1:0]);$uid=(int)$db->lastInsertId();}
 }
 if($old) $db->prepare('UPDATE miembros SET nombre=?,empresa=?,telefono=?,id_categoria=?,fecha_ingreso=?,activo=?,estatus=?,id_referido_por=?,id_usuario=? WHERE id_miembro=?')->execute([$nombre,$empresa,$telefono,$category,$date,$status==='Activo'?1:0,$status,$origin,$uid,$id]);
 else { $db->prepare('INSERT INTO miembros(nombre,empresa,telefono,id_categoria,fecha_ingreso,activo,estatus,id_referido_por,id_usuario) VALUES(?,?,?,?,?,?,?,?,?)')->execute([$nombre,$empresa,$telefono,$category,$date,$status==='Activo'?1:0,$status,$origin,$uid]);$id=(int)$db->lastInsertId(); }
 if(isset($visit)&&$visit){$db->prepare("UPDATE visitas SET estado='Convertido',miembro_convertido_id=? WHERE id=?")->execute([$id,$visit['id']]);netx_audit('Convertir invitado a miembro','visitas',$visit['id'],['miembro_id'=>$id,'originador_id'=>$origin]);}
 if(!$self&&$status==='Activo')netx_assert_capacity();
 $db->commit();
} catch(PDOException $e) {
 if($db->inTransaction()) $db->rollBack();
 if($e->getCode()==='23000') json_out(['success'=>false,'message'=>'El correo ya existe o el giro ya está ocupado por un miembro activo.'],409);
 throw $e;
}
$saved=array_values(array_filter(netx_members(),fn($m)=>$m['id']===$id))[0];
if($self) { $_SESSION['user']=array_replace($user,$saved,['id'=>$user['id'],'idMiembro'=>$id]); }
json_out(['success'=>true,'miembro'=>$saved],$old?200:201);
