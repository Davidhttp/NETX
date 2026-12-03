<?php
declare(strict_types=1);
require_once __DIR__.'/vendor/phpmailer/src/Exception.php';
require_once __DIR__.'/vendor/phpmailer/src/PHPMailer.php';
require_once __DIR__.'/vendor/phpmailer/src/SMTP.php';
require_once __DIR__.'/config/web.php';
function netx_mailer(array $row): PHPMailer\PHPMailer\PHPMailer {
 $mail=new PHPMailer\PHPMailer\PHPMailer(true);$mail->CharSet='UTF-8';
 $mail->setFrom((string)env('MAIL_FROM','netx@localhost.test'),(string)env('MAIL_FROM_NAME','NETX'));
 $mail->addAddress($row['destinatario']);$mail->Subject=$row['asunto'];$mail->Body=$row['cuerpo'];
 $domain=substr(strrchr($mail->From,'@')?:'@localhost.test',1);
 $mail->MessageID='<netx-'.$row['id'].'-'.substr(hash('sha256',(string)env('DB_NAME','netx')),0,12).'@'.$domain.'>';
 return $mail;
}
function netx_send_mail_batch(): array {
 $db=netx_db();$lock='netx_mail_'.substr(hash('sha256',(string)env('DB_NAME','netx')),0,24);$st=$db->prepare('SELECT GET_LOCK(?,0)');$st->execute([$lock]);if(!(int)$st->fetchColumn())return ['procesados'=>0,'errores'=>0];
 $done=0;$errors=0;
 try{
  foreach($db->query("SELECT * FROM correo_salida WHERE estado IN ('Pendiente','Error') AND intentos<5 ORDER BY id LIMIT 50") as $r){
   try {
    $mode=(string)env('MAIL_TRANSPORT','local');$mail=netx_mailer($r);
    if($mode==='local'){$mail->preSend();$state='Local';}
    elseif($mode==='smtp'){
     $host=(string)env('MAIL_HOST','');if($host==='')throw new RuntimeException('Configura MAIL_HOST de forma privada.');
     $secure=(string)env('MAIL_ENCRYPTION','tls');if(!in_array($host,['127.0.0.1','localhost','::1'],true)&&!in_array($secure,['tls','ssl'],true))throw new RuntimeException('SMTP externo requiere TLS o SSL.');
     $mail->isSMTP();$mail->Host=$host;$mail->Port=(int)env('MAIL_PORT',587);$mail->SMTPSecure=$secure;$mail->SMTPAutoTLS=$secure!=='';
     $mail->SMTPAuth=(string)env('MAIL_USERNAME','')!=='';$mail->Username=(string)env('MAIL_USERNAME','');$mail->Password=(string)env('MAIL_PASSWORD','');$mail->Timeout=10;$mail->send();$state='Enviado';
    }else throw new RuntimeException('MAIL_TRANSPORT debe ser local o smtp.');
    $db->prepare('UPDATE correo_salida SET estado=?,intentos=intentos+1,error=NULL,enviado=CURRENT_TIMESTAMP WHERE id=?')->execute([$state,$r['id']]);$done++;
   }catch(Throwable $e){$db->prepare("UPDATE correo_salida SET estado='Error',intentos=intentos+1,error='No se pudo entregar. Revisa configuración SMTP y el log privado del servidor.' WHERE id=?")->execute([$r['id']]);error_log('[NETX correo] Falló mensaje #'.$r['id']);$errors++;}
  }
 }finally{$st=$db->prepare('SELECT RELEASE_LOCK(?)');$st->execute([$lock]);}
 return ['procesados'=>$done,'errores'=>$errors];
}
