<?php
declare(strict_types=1);
// Solo CLI: migraciones incrementales sin borrar miembros, referidos ni usuarios.
if(PHP_SAPI!=='cli') {http_response_code(404);exit;}
require_once __DIR__.'/../config/database.php';
$db=netx_db();
if((int)$db->query("SELECT GET_LOCK('netx_schema_migration',10)")->fetchColumn()!==1) throw new RuntimeException('Otra migración sigue en ejecución.');
try {
 $db->exec('CREATE TABLE IF NOT EXISTS schema_migrations (version VARCHAR(100) PRIMARY KEY, aplicada TIMESTAMP DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB');
 $version='002_operacion';$st=$db->prepare('SELECT version FROM schema_migrations WHERE version=?');$st->execute([$version]);
 if(!$st->fetchColumn()) {
 // Si hubo una interrupción entre sentencias DDL, continuar sin recrear datos.
 $st=$db->query("SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='miembros' AND COLUMN_NAME='estatus'");
 if(!(int)$st->fetchColumn()) {
  $db->exec("ALTER TABLE miembros ADD COLUMN estatus ENUM('Activo','Suspendido','Baja') NOT NULL DEFAULT 'Activo'");
  $db->exec("UPDATE miembros SET estatus='Baja' WHERE activo=FALSE");
 }
 $sql=file_get_contents(__DIR__.'/../../database/migrations/002_operacion.sql');
 $sql=preg_replace('/--[^\n]*\n/','',$sql);
 foreach(explode(';',$sql) as $statement) {
  $statement=trim($statement);
  if(!str_starts_with($statement,'CREATE TABLE ')) continue;
  $db->exec(str_replace('CREATE TABLE ','CREATE TABLE IF NOT EXISTS ',$statement));
 }
 $db->prepare('INSERT INTO schema_migrations(version) VALUES(?)')->execute([$version]);
 echo "Aplicada 002_operacion. No se borraron registros.\n";
 }
 $db->exec("INSERT IGNORE INTO configuracion_capitulo(id,datos) VALUES(1,JSON_OBJECT())");
 $version='003_gestion';$st=$db->prepare('SELECT version FROM schema_migrations WHERE version=?');$st->execute([$version]);
 if(!$st->fetchColumn()) {
  $sql=preg_replace('/--[^\n]*\n/','',file_get_contents(__DIR__.'/../../database/migrations/003_gestion.sql'));
  foreach(explode(';',$sql) as $statement) if(trim($statement)!=='') $db->exec(trim($statement));
  foreach(['UPDATE','DELETE'] as $verb) {
   $name='netx_auditoria_'.strtolower($verb);$check=$db->prepare('SELECT COUNT(*) FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA=DATABASE() AND TRIGGER_NAME=?');$check->execute([$name]);
   if(!(int)$check->fetchColumn()) $db->exec("CREATE TRIGGER $name BEFORE $verb ON auditoria FOR EACH ROW SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='La auditoria es de solo anexado'");
  }
  $db->prepare('INSERT INTO schema_migrations(version) VALUES(?)')->execute([$version]);
  echo "Aplicada 003_gestion. Datos anteriores conservados.\n";
 }
 $version='004_asistencia';$st=$db->prepare('SELECT version FROM schema_migrations WHERE version=?');$st->execute([$version]);
 if(!$st->fetchColumn()) {
  $sql=preg_replace('/--[^\n]*\n/','',file_get_contents(__DIR__.'/../../database/migrations/004_asistencia.sql'));
  foreach(explode(';',$sql) as $statement)if(preg_match('/ADD COLUMN (\w+)/',$statement,$match)){
   $st=$db->prepare("SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='asistencias' AND COLUMN_NAME=?");$st->execute([$match[1]]);if(!(int)$st->fetchColumn())$db->exec(trim($statement));
  }
  $db->prepare('INSERT INTO schema_migrations(version) VALUES(?)')->execute([$version]);echo "Aplicada 004_asistencia.\n";
 }
 $version='005_visitas';$st=$db->prepare('SELECT version FROM schema_migrations WHERE version=?');$st->execute([$version]);
 if(!$st->fetchColumn()) {
  $st=$db->query("SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='visitas' AND COLUMN_NAME='asistencia'");if(!(int)$st->fetchColumn())$db->exec(trim(file_get_contents(__DIR__.'/../../database/migrations/005_visitas.sql')));
  $db->exec("UPDATE visitas SET asistencia='Presente' WHERE estado='Asistio'");
  $db->prepare('INSERT INTO schema_migrations(version) VALUES(?)')->execute([$version]);echo "Aplicada 005_visitas.\n";
 }
 echo "Migraciones al día.\n";
} finally {$db->query("SELECT RELEASE_LOCK('netx_schema_migration')");}
