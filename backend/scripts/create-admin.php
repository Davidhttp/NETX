<?php
declare(strict_types=1);
if(PHP_SAPI!=='cli') {http_response_code(404);exit;}
require_once __DIR__.'/../config/database.php';
$db=netx_db();
if((int)$db->query("SELECT GET_LOCK('netx_first_admin',10)")->fetchColumn()!==1) throw new RuntimeException('Otra instalación está en curso.');
try {
 if((int)$db->query("SELECT COUNT(*) FROM usuarios u JOIN roles r ON r.id_rol=u.id_rol WHERE r.nombre IN ('administrador','administrador_general') AND u.activo=1")->fetchColumn()>0) {
  echo "Ya existe una cuenta administradora. No se cambió su contraseña.\n";exit;
 }
 $email=trim((string)getenv('NETX_ADMIN_EMAIL'));$password=(string)getenv('NETX_ADMIN_PASSWORD');
 $name=trim((string)(getenv('NETX_ADMIN_NAME')?:'Administrador NETX'));
 if(!filter_var($email,FILTER_VALIDATE_EMAIL)||strlen($email)>150||strlen($password)<10||strlen($password)>200||mb_strlen($name)>100) throw new RuntimeException('Define un correo válido y una contraseña de 10 a 200 caracteres para la primera cuenta.');
 $db->beginTransaction();
 $db->exec("INSERT IGNORE INTO categorias(nombre) VALUES('Administración del capítulo')");
 $db->prepare("INSERT INTO usuarios(nombre,correo,password_hash,id_rol) VALUES(?,?,?,(SELECT id_rol FROM roles WHERE nombre='administrador'))")->execute([$name,$email,password_hash($password,PASSWORD_DEFAULT)]);
 $uid=(int)$db->lastInsertId();
 $db->prepare("INSERT INTO miembros(id_usuario,id_categoria,nombre,empresa,fecha_ingreso,activo,estatus) VALUES(?,(SELECT id_categoria FROM categorias WHERE nombre='Administración del capítulo'),?,'NETX',CURDATE(),1,'Activo')")->execute([$uid,$name]);
 $db->commit();echo "Primera cuenta administradora creada. La contraseña no se muestra ni se guarda en el repositorio.\n";
} catch(Throwable $e) {
 if($db->inTransaction())$db->rollBack();fwrite(STDERR,'No se creó la cuenta: '.$e->getMessage().PHP_EOL);exit(1);
} finally {$db->query("SELECT RELEASE_LOCK('netx_first_admin')");}
