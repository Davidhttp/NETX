<?php
declare(strict_types=1);
require_once __DIR__.'/_bootstrap.php';$u=netx_require_login();$db=netx_db();$method=$_SERVER['REQUEST_METHOD'];
if($method==='GET'){netx_require_role('administrador');json_out(['success'=>true,'usuarios'=>$db->query('SELECT u.id_usuario id,u.nombre,u.correo email,u.activo,r.nombre rol,m.id_miembro miembroId FROM usuarios u JOIN roles r ON r.id_rol=u.id_rol LEFT JOIN miembros m ON m.id_usuario=u.id_usuario ORDER BY u.nombre')->fetchAll(),'roles'=>$db->query('SELECT nombre FROM roles ORDER BY nombre')->fetchAll(PDO::FETCH_COLUMN)]);}
if(!in_array($method,['POST','PUT'],true))json_out(['success'=>false,'message'=>'Método no permitido.'],405);
$d=netx_body();$self=($d['action']??'')==='perfil';if(!$self)netx_require_role('administrador');
$id=$self?(int)$u['id']:(int)($d['id']??0);$name=netx_field($d,'nombre',100);$email=netx_field($d,'email',150);$password=netx_field($d,'password',200,false);
if(!filter_var($email,FILTER_VALIDATE_EMAIL)||($password!==''&&strlen($password)<10)||(!$id&&strlen($password)<10))json_out(['success'=>false,'message'=>'Correo válido y contraseña inicial de mínimo diez caracteres.'],422);
$role=$self?$u['rolClave']:netx_field($d,'rol',50);$active=$self?true:(bool)($d['activo']??true);
$st=$db->prepare('SELECT id_rol FROM roles WHERE nombre=?');$st->execute([$role]);$rid=$st->fetchColumn();if(!$rid)json_out(['success'=>false,'message'=>'Rol inválido.'],422);
try{
 $db->beginTransaction();$db->query('SELECT id FROM configuracion_capitulo WHERE id=1 FOR UPDATE')->fetch();$db->query("SELECT u.id_usuario FROM usuarios u JOIN roles r ON r.id_rol=u.id_rol WHERE r.nombre IN ('administrador','administrador_general') ORDER BY u.id_usuario FOR UPDATE")->fetchAll();
 $old=null;if($id){$st=$db->prepare('SELECT u.*,r.nombre rol,m.id_miembro FROM usuarios u JOIN roles r ON r.id_rol=u.id_rol LEFT JOIN miembros m ON m.id_usuario=u.id_usuario WHERE u.id_usuario=? FOR UPDATE');$st->execute([$id]);$old=$st->fetch();if(!$old)json_out(['success'=>false,'message'=>'Cuenta inexistente.'],404);}
 if($id===$u['id']&&(!$active||$role!==$u['rolClave']))json_out(['success'=>false,'message'=>'No puedes desactivar tu cuenta ni cambiar tu propio rol.'],422);
 if(!$old&&$role==='miembro')json_out(['success'=>false,'message'=>'Para crear un miembro usa Gestión de Miembros: necesita giro y ficha comercial.'],422);
 if(($old['id_miembro']??null)&&in_array($role,['invitado','prospecto'],true))json_out(['success'=>false,'message'=>'Un socio con historial no se convierte en visitante cambiando su rol.'],422);
 if($old){
  $db->prepare('UPDATE usuarios SET nombre=?,correo=?,id_rol=?,activo=? WHERE id_usuario=?')->execute([$name,$email,$rid,$active?1:0,$id]);if($password!=='')$db->prepare('UPDATE usuarios SET password_hash=? WHERE id_usuario=?')->execute([password_hash($password,PASSWORD_DEFAULT),$id]);
  if(!$old['id_miembro']&&$old['correo']!==$email)$db->prepare('UPDATE visitas SET email=? WHERE email=?')->execute([$email,$old['correo']]);
  if($old['id_miembro']){$db->prepare('UPDATE miembros SET nombre=?,activo=?,estatus=? WHERE id_miembro=?')->execute([$name,$active?1:0,$active?'Activo':'Suspendido',$old['id_miembro']]);}
 }else{$db->prepare('INSERT INTO usuarios(nombre,correo,password_hash,id_rol,activo) VALUES(?,?,?,?,?)')->execute([$name,$email,password_hash($password,PASSWORD_DEFAULT),$rid,$active?1:0]);$id=(int)$db->lastInsertId();}
 if(($old['id_miembro']??null)&&$active)netx_assert_capacity();netx_audit('Guardar cuenta','usuarios',$id,['rol'=>$role,'activo'=>$active]);$db->commit();json_out(['success'=>true,'id'=>$id],$old?200:201);
}catch(PDOException $e){if($db->inTransaction())$db->rollBack();if($e->getCode()==='23000')json_out(['success'=>false,'message'=>'El correo ya existe o el giro está ocupado al reactivar.'],409);throw $e;}
