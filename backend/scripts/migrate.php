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
 if($st->fetchColumn()) {echo "Migraciones al día.\n";exit;}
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
} finally {$db->query("SELECT RELEASE_LOCK('netx_schema_migration')");}
