<?php
declare(strict_types=1);
require_once __DIR__.'/_bootstrap.php';$u=netx_require_login();$db=netx_db();
$categories=['reuniones','presentaciones','asistencia','referidos','negocios','invitados','cuotas','cumplimiento'];
if($_SERVER['REQUEST_METHOD']==='GET'){
 if(isset($_GET['eml'])){
  $st=$db->prepare('SELECT c.* FROM correo_salida c JOIN notificaciones n ON n.id=c.notificacion_id WHERE c.id=?'.(netx_admin($u)?'':' AND n.usuario_id=?'));$st->execute(netx_admin($u)?[(int)$_GET['eml']]:[(int)$_GET['eml'],$u['id']]);$r=$st->fetch();if(!$r)json_out(['success'=>false,'message'=>'Correo no encontrado.'],404);
  require_once __DIR__.'/../correo.php';$mail=netx_mailer($r);$mail->preSend();header('Content-Type: message/rfc822');header('Content-Disposition: attachment; filename="NETX-correo-'.(int)$r['id'].'.eml"');echo $mail->getSentMIMEMessage();exit;
 }
 $st=$db->prepare('SELECT * FROM notificaciones WHERE usuario_id=? ORDER BY id DESC LIMIT 300');$st->execute([$u['id']]);$notices=$st->fetchAll();
 $st=$db->prepare('SELECT c.*,u.nombre destinatarioNombre FROM correo_salida c JOIN notificaciones n ON n.id=c.notificacion_id JOIN usuarios u ON u.id_usuario=n.usuario_id'.(netx_admin($u)?'':' WHERE n.usuario_id=?').' ORDER BY c.id DESC LIMIT 300');$st->execute(netx_admin($u)?[]:[$u['id']]);$mail=$st->fetchAll();
 $st=$db->prepare('SELECT datos FROM preferencias_notificacion WHERE usuario_id=?');$st->execute([$u['id']]);$prefs=json_decode($st->fetchColumn()?:'{}',true);
 json_out(['success'=>true,'notificaciones'=>$notices,'correos'=>$mail,'preferencias'=>$prefs,'categorias'=>$categories,'transporte'=>(string)env('MAIL_TRANSPORT','local'),'puedeAdministrar'=>netx_admin($u)]);
}
if($_SERVER['REQUEST_METHOD']!=='POST')json_out(['success'=>false,'message'=>'Método no permitido.'],405);
$d=netx_body();$action=netx_field($d,'action',30);
if($action==='leer'){$db->prepare('UPDATE notificaciones SET leida=1 WHERE usuario_id=? AND (?=0 OR id=?)')->execute([$u['id'],(int)($d['id']??0),(int)($d['id']??0)]);}
elseif($action==='preferencias'){$prefs=[];foreach($categories as $c){foreach(['interno','correo'] as $key){$value=$d['preferencias'][$c][$key]??true;if(!is_bool($value))json_out(['success'=>false,'message'=>'Preferencias inválidas.'],422);$prefs[$c][$key]=$value;}}$db->prepare('INSERT INTO preferencias_notificacion(usuario_id,datos) VALUES(?,?) ON DUPLICATE KEY UPDATE datos=VALUES(datos)')->execute([$u['id'],json_encode($prefs)]);}
elseif($action==='recordatorios'){
 // Un bloqueo global por BD evita avisos duplicados y la clave única hace reintentos seguros.
 $lock='netx_reminders_'.substr(hash('sha256',(string)env('DB_NAME','netx')),0,20);$st=$db->prepare('SELECT GET_LOCK(?,0)');$st->execute([$lock]);$created=0;
 if((int)$st->fetchColumn())try{$created=netx_reminders();}finally{$st=$db->prepare('SELECT RELEASE_LOCK(?)');$st->execute([$lock]);}
}elseif($action==='procesarCorreo'){netx_require_role('administrador');require_once __DIR__.'/../correo.php';$result=netx_send_mail_batch();}
else json_out(['success'=>false,'message'=>'Acción desconocida.'],422);
json_out(['success'=>true,'nuevas'=>$created??0,'correo'=>$result??null]);
