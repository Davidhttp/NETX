<?php
declare(strict_types=1);
// Primera instalación por SSH. Recibe secretos por stdin, nunca como argumentos.
if(PHP_SAPI!=='cli'){http_response_code(404);exit;}
ini_set('display_errors','0');
$stage='datos';
try {
 $root=dirname(__DIR__,2);
 if(is_file($root.'/.env'))throw new RuntimeException('La configuración ya existe; se conservó sin cambios.');
 $input=json_decode(stream_get_contents(STDIN,65537),true,32,JSON_THROW_ON_ERROR);
 if(!is_array($input))throw new RuntimeException('Configuración inválida.');
 foreach(['APP_URL','DB_HOST','DB_NAME','DB_USER','DB_PASS','ADMIN_NAME','ADMIN_EMAIL','ADMIN_PASSWORD'] as $key)if(!is_string($input[$key]??null)||$input[$key]==='')throw new RuntimeException('Falta un dato obligatorio.');
 if(!preg_match('/^[a-zA-Z0-9_.-]+$/D',$input['DB_HOST'])||!preg_match('/^[a-zA-Z0-9_]{1,64}$/D',$input['DB_NAME'])||!preg_match('/^[a-zA-Z0-9_]{1,64}$/D',$input['DB_USER']))throw new RuntimeException('Conexión inválida.');
 if(!filter_var($input['ADMIN_EMAIL'],FILTER_VALIDATE_EMAIL)||strlen($input['ADMIN_EMAIL'])>150||strlen($input['ADMIN_PASSWORD'])<12||strlen($input['ADMIN_PASSWORD'])>200||mb_strlen($input['ADMIN_NAME'])>100)throw new RuntimeException('Revisa el correo, nombre y contraseña de NETX (12 a 200 caracteres).');
 $port=filter_var($input['DB_PORT']??3306,FILTER_VALIDATE_INT,['options'=>['min_range'=>1,'max_range'=>65535]]);if($port===false)throw new RuntimeException('Puerto inválido.');
 $config=['APP_ENV'=>'production','APP_DEBUG'=>'false','APP_URL'=>$input['APP_URL'],'TRUSTED_PROXIES'=>'','DB_HOST'=>$input['DB_HOST'],'DB_PORT'=>(string)$port,'DB_NAME'=>$input['DB_NAME'],'DB_USER'=>$input['DB_USER'],'DB_PASS'=>$input['DB_PASS'],'DB_EXISTING_ONLY'=>'true','DB_CHARSET'=>'utf8mb4','SESSION_NAME'=>'NETXSESSID','SESSION_LIFETIME'=>'28800','MAIL_TRANSPORT'=>'local','MAIL_FROM'=>'netx@localhost.test','MAIL_FROM_NAME'=>'NETX'];
 foreach($config as $key=>$value){putenv($key.'='.$value);$_ENV[$key]=$value;}
 require_once __DIR__.'/../config/web.php';require_once __DIR__.'/../config/database.php';
 netx_require_public_configuration();
 foreach(['pdo_mysql','mbstring','openssl'] as $ext)if(!extension_loaded($ext))throw new RuntimeException('Falta una extensión PHP requerida.');
 $stage='conexion';
 netx_database_engine((string)netx_db()->query('SELECT VERSION()')->fetchColumn());
 $stage='esquema';
 require __DIR__.'/install.php';require __DIR__.'/migrate.php';
 if((int)netx_db()->query('SELECT COUNT(*) FROM usuarios')->fetchColumn()>0)throw new RuntimeException('La base ya contiene usuarios; se conservó. Usa una base nueva para la primera instalación.');
 $stage='administrador';
 foreach(['NAME','EMAIL','PASSWORD'] as $field)putenv('NETX_ADMIN_'.$field.'='.$input['ADMIN_'.$field]);
 require __DIR__.'/create-admin.php';
 $stage='archivo_privado';
 $contents="";foreach($config as $key=>$value)$contents.=$key.'='.json_encode($value,JSON_UNESCAPED_SLASHES|JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR).PHP_EOL;
 $previous=umask(0077);$file=fopen($root.'/.env','x');if(!$file)throw new RuntimeException('No se pudo guardar la configuración privada.');
 try{if(fwrite($file,$contents)!==strlen($contents))throw new RuntimeException('No se pudo guardar la configuración completa.');}finally{fclose($file);umask($previous);}
 chmod($root.'/.env',0600);
 echo "NETX instalado. Configuración privada guardada. Correo en buzón local hasta configurar SMTP.\n";
}catch(Throwable $e){
 $code=$e instanceof PDOException?(int)($e->errorInfo[1]??0):0;
 $message=match(true){
  $code===1045=>'La base rechazó la contraseña del alojamiento. Revisa la contraseña del usuario MySQL en alwaysdata.',
  $code===1044=>'El usuario MySQL no tiene acceso a la base del proyecto.',
  $code===1049=>'No se encontró la base configurada.',
  in_array($code,[2002,2003,2005],true)=>'No se pudo conectar al servidor de base de datos.',
  $stage==='datos'=>'Revisa el correo y nombre; la contraseña de NETX requiere entre 12 y 200 bytes.',
  default=>'Revisa los datos y permisos del servidor.'
 };
 fwrite(STDERR,'No se completó la configuración. Etapa: '.$stage.'. Código BD: '.$code.'. '.$message." Las contraseñas no se muestran.\n");exit(1);
}
