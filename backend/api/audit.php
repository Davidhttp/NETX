<?php
declare(strict_types=1);
require_once __DIR__.'/_bootstrap.php';netx_require_role('administrador','presidente');$db=netx_db();
if($_SERVER['REQUEST_METHOD']!=='GET')json_out(['success'=>false,'message'=>'La auditoría solo admite consulta.'],405);
$db->beginTransaction();$prev=str_repeat('0',64);$ok=true;$rows=$db->query('SELECT * FROM auditoria ORDER BY id')->fetchAll();
foreach($rows as $r){$record=['usuario_id'=>$r['usuario_id']===null?null:(int)$r['usuario_id'],'accion'=>$r['accion'],'entidad'=>$r['entidad'],'entidad_id'=>$r['entidad_id'],'datos'=>json_decode($r['datos'],true),'fecha'=>$r['fecha'],'anterior'=>$r['anterior']];if($r['anterior']!==$prev||!hash_equals($r['hash'],hash('sha256',netx_canonical($record)))){$ok=false;break;}$prev=$r['hash'];}
if($prev!==$db->query('SELECT hash FROM auditoria_cabeza WHERE id=1')->fetchColumn())$ok=false;
$db->commit();
json_out(['success'=>true,'cadenaValida'=>$ok,'total'=>count($rows),'registros'=>array_reverse(array_slice($rows,-200))]);
