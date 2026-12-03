<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require_once __DIR__.'/../config/database.php';
try {
 $cfg=netx_config()['db'];
 if(!preg_match('/^[a-zA-Z0-9_]{1,64}$/',$cfg['name'])) throw new RuntimeException('Nombre de base inválido.');
 $pdo=new PDO(sprintf('mysql:host=%s;port=%d;charset=utf8mb4',$cfg['host'],$cfg['port']),$cfg['user'],$cfg['pass'],[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);
 $version=$pdo->query('SELECT VERSION()')->fetchColumn();
 if(str_contains($version,'MariaDB')||(int)$version<8) throw new RuntimeException('Este proyecto requiere MySQL 8 o posterior.');
 $sql=file_get_contents(__DIR__.'/../../database/NETX_DB.sql');
 $sql=preg_replace('/--[^\n]*(?:\n|$)/','',$sql);
 $sql=preg_replace('/\bnetx_db\b/','`'.$cfg['name'].'`',$sql);
 foreach(explode(';',$sql) as $statement) {
  $statement=trim($statement);
  if($statement===''||preg_match('/^(SHOW|SELECT)\b/i',$statement)) continue;
  $pdo->exec($statement);
 }
 echo "Base inicial preparada. Se conservaron los registros existentes.\n";
} catch(Throwable $e) { fwrite(STDERR,'No se pudo preparar MySQL: '.$e->getMessage().PHP_EOL);exit(1); }
