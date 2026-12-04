<?php
declare(strict_types=1);
// Lanzador Windows para los accesos .cmd. No cambia políticas de Windows.
if(PHP_SAPI!=='cli') {http_response_code(404);exit;}
chdir(dirname(__DIR__,2));
function local_run(array $command,?array $environment=null): int {
 $process=proc_open($command,[0=>STDIN,1=>STDOUT,2=>STDERR],$pipes,getcwd(),$environment,['bypass_shell'=>true]);
 if(!is_resource($process)) throw new RuntimeException('No fue posible iniciar el proceso.');
 return proc_close($process);
}
function local_secret(string $prompt): string {
 // Read-Host es un comando integrado: oculta la entrada y no ejecuta un .ps1.
 $quoted="'".str_replace("'","''",$prompt)."'";
 $command='$s=Read-Host '.$quoted.' -AsSecureString; $p=([System.Management.Automation.PSCredential]::new("NETX",$s)).GetNetworkCredential().Password; Write-Output ("NETX_SECRET_JSON:"+(ConvertTo-Json -Compress -InputObject $p))';
 $process=proc_open(['powershell.exe','-NoProfile','-Command',$command],[0=>STDIN,1=>['pipe','w'],2=>STDERR],$pipes,null,null,['bypass_shell'=>true]);
 if(!is_resource($process)) throw new RuntimeException('No se pudo abrir la entrada de contraseña.');
 $value=stream_get_contents($pipes[1]);fclose($pipes[1]);
 if(proc_close($process)!==0) throw new RuntimeException('No se pudo leer la contraseña.');
 if(!preg_match('/NETX_SECRET_JSON:("[^\r\n]*")/',$value,$match)) throw new RuntimeException('No se recibió la contraseña.');
 $password=json_decode($match[1],true,8,JSON_THROW_ON_ERROR);
 if(!is_string($password)) throw new RuntimeException('Entrada de contraseña inválida.');
 return $password;
}
function local_prompt(string $prompt,string $default=''): string {
 echo $prompt.($default!==''?" [$default]":'').': ';
 $value=trim((string)fgets(STDIN));return $value!==''?$value:$default;
}
function local_check_php(): void {
 if(PHP_VERSION_ID<80300) throw new RuntimeException('Se requiere PHP 8.3 o posterior.');
 if(extension_loaded('pdo_mysql')&&extension_loaded('mbstring')) return;
 $root=dirname(PHP_BINARY);$ini=$root.DIRECTORY_SEPARATOR.'php.ini';
 if(is_file($ini)) throw new RuntimeException('Activa pdo_mysql y mbstring en '.$ini.' y vuelve a preparar NETX.');
 $template=$root.DIRECTORY_SEPARATOR.'php.ini-production';
 if(!is_file($template)) throw new RuntimeException('La instalación PHP no contiene php.ini-production.');
 $sessions=(string)getenv('LOCALAPPDATA').'/NETX/php-sessions';
 if(!is_dir($sessions)&&!mkdir($sessions,0700,true)) throw new RuntimeException('No se pudo crear la carpeta de sesiones.');
 $contents=str_replace([';extension=mbstring',';extension=pdo_mysql',';extension=openssl'],['extension=mbstring','extension=pdo_mysql','extension=openssl'],file_get_contents($template));
 $contents.="\nextension_dir = \"".str_replace('\\','/',$root)."/ext\"\nsession.save_path = \"".str_replace('\\','/',$sessions)."\"\ndate.timezone = America/Mexico_City\ndisplay_errors = Off\nlog_errors = On\n";
 if(file_put_contents($ini,$contents)===false) throw new RuntimeException('No se pudo guardar php.ini.');
 if(in_array('--configured',$GLOBALS['argv'],true)) throw new RuntimeException('PHP no pudo cargar las extensiones. Revisa el mensaje de Windows.');
 exit(local_run([PHP_BINARY,'-c',$ini,__FILE__,...array_slice($GLOBALS['argv'],1),'--configured']));
}
function local_listening(string $host,int $port): bool {
 $socket=@fsockopen($host,$port,$code,$message,0.5);
 if(!$socket)return false;fclose($socket);return true;
}
function local_database(): void {
 $cfg=netx_config()['db'];$data=(string)env('NETX_MYSQL_DATA_DIR','');
 if($data===''||!in_array($cfg['host'],['127.0.0.1','localhost'],true)||local_listening($cfg['host'],$cfg['port'])) return;
 $data=realpath($data);
 if(!$data||!is_file($data.'/auto.cnf')) throw new RuntimeException('La carpeta de la instancia local no está inicializada. No se cambió ningún dato.');
 $candidates=glob((string)getenv('ProgramFiles').'/MySQL/MySQL Server 8*/bin/mysqld.exe');
 if(!$candidates) throw new RuntimeException('No se encontró MySQL Server 8.');
 $exe=$candidates[0];$base=dirname(dirname($exe));
 $quote=fn($s)=>"'".str_replace("'","''",$s)."'";
 $logs=(string)getenv('LOCALAPPDATA').'/NETX/logs';if(!is_dir($logs))mkdir($logs,0700,true);
 $stamp=date('Ymd-His');
 $args=['--no-defaults','--basedir="'.$base.'"','--datadir="'.$data.'"','--port='.$cfg['port'],'--bind-address=127.0.0.1','--mysqlx=OFF','--console'];
 $command='Start-Process -WindowStyle Hidden -FilePath '.$quote($exe).' -ArgumentList @('.implode(',',array_map($quote,$args)).') -RedirectStandardOutput '.$quote($logs.'/mysql-'.$stamp.'.log').' -RedirectStandardError '.$quote($logs.'/mysql-'.$stamp.'-error.log');
 if(local_run(['powershell.exe','-NoProfile','-Command',$command])!==0) throw new RuntimeException('No fue posible iniciar MySQL.');
 for($i=0;$i<30;$i++){usleep(500000);if(local_listening($cfg['host'],$cfg['port']))return;}
 throw new RuntimeException('MySQL no inició. Revisa los registros en '.$logs);
}
try {
 local_check_php();
 $action=$argv[1]??'start';
 if(!in_array($action,['start','prepare'],true)) throw new RuntimeException('Acción inválida.');
 if(!is_file('.env')) {
  if($action!=='prepare') throw new RuntimeException('Primero ejecuta PREPARAR-NETX.cmd.');
  echo "Conexión local MySQL. La contraseña no se muestra ni se sube a Git.\n";
  $host=local_prompt('Servidor','127.0.0.1');$port=local_prompt('Puerto','3306');$name=local_prompt('Base de datos','netx_db');$user=local_prompt('Usuario MySQL','root');
  if(!preg_match('/^[A-Za-z0-9._:-]+$/',$host)||!ctype_digit($port)||(int)$port<1||(int)$port>65535||!preg_match('/^[A-Za-z0-9_]{1,64}$/',$name)) throw new RuntimeException('Servidor, puerto o nombre de base inválido.');
  fwrite(STDERR,"Escribe la contraseña MySQL en la solicitud protegida.\n");
  $password=local_secret('Contraseña MySQL');
  $lines=['APP_ENV=local','APP_DEBUG=false','DB_HOST='.$host,'DB_PORT='.$port,'DB_NAME='.$name,'DB_USER='.json_encode($user),'DB_PASS='.json_encode($password),'DB_CHARSET=utf8mb4','SESSION_NAME=NETXSESSID','SESSION_LIFETIME=28800'];
  if(file_put_contents('.env',implode(PHP_EOL,$lines).PHP_EOL)===false)throw new RuntimeException('No se pudo guardar .env.');
  unset($password,$lines);
 }
 require_once __DIR__.'/../config/database.php';
 local_database();
 if($action==='prepare'&&local_run([PHP_BINARY,'backend/scripts/install.php'])!==0) throw new RuntimeException('Revisa MySQL y los datos de .env.');
 if(local_run([PHP_BINARY,'backend/scripts/migrate.php'])!==0) throw new RuntimeException('No se pudo aplicar la migración.');
 if($action==='prepare') {
  $db=netx_db();
  $exists=(int)$db->query("SELECT COUNT(*) FROM usuarios u JOIN roles r ON r.id_rol=u.id_rol WHERE r.nombre='administrador' AND u.activo=1")->fetchColumn();
  if(!$exists) {
   $adminName=local_prompt('Nombre del primer administrador','Administrador NETX');$email=local_prompt('Correo para iniciar sesión');
   fwrite(STDERR,"Crea una contraseña NETX distinta de MySQL (mínimo 10 caracteres).\n");
   $password=local_secret('Contraseña NETX');
   $environment=array_merge(getenv(),['NETX_ADMIN_NAME'=>$adminName,'NETX_ADMIN_EMAIL'=>$email,'NETX_ADMIN_PASSWORD'=>$password]);
   $result=local_run([PHP_BINARY,'backend/scripts/create-admin.php'],$environment);unset($password,$environment);
   if($result!==0)throw new RuntimeException('Vuelve a preparar NETX para completar la cuenta.');
  } else echo "Se conservó la cuenta administradora existente y su contraseña.\n";
  echo "Preparación completa. Abre ABRIR-NETX.cmd.\n";exit;
 }
 $port=(int)(getenv('NETX_WEB_PORT')?:8000);
 if($port<1024||$port>65535)throw new RuntimeException('Puerto web inválido.');
 if(local_listening('127.0.0.1',$port)) {echo "Ya hay un servidor en http://127.0.0.1:$port. Revisa esa dirección antes de abrir otra instancia.\n";exit;}
 echo "NETX real: http://127.0.0.1:$port/frontend/login.html\nConserva esta ventana abierta. Ctrl+C detiene la página; los datos permanecen en MySQL.\n";
 exit(local_run([PHP_BINARY,'-S','127.0.0.1:'.$port,'router.php']));
} catch(Throwable $e) {fwrite(STDERR,'NETX: '.$e->getMessage().PHP_EOL);exit(1);}
