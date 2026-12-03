<?php
declare(strict_types=1);
require_once __DIR__.'/_bootstrap.php';
require_once __DIR__.'/../domain.php';
netx_require_login();
if($_SERVER['REQUEST_METHOD']==='GET') json_out(['success'=>true,'reglas'=>netx_rules()]);
if($_SERVER['REQUEST_METHOD']!=='PUT') json_out(['success'=>false,'message'=>'Método no permitido.'],405);
netx_require_role('administrador');
$data=netx_body(); $rules=netx_rules();
foreach(NETX_RULE_MAP as $key=>$map) $rules[$key]=netx_int($data[$key]??null,$key==='inasistenciasPermitidas'?0:1,$key==='inasistenciasPermitidas'?2:($key==='duracionPitchSegundos'?3600:1000),$key);
foreach(['nombreCapitulo','sedeHabitual','horarioHabitual'] as $key) $rules[$key]=netx_field($data,$key,200);
$db=netx_db(); $db->beginTransaction();
foreach(NETX_RULE_MAP as $key=>[$name,$factor]) $db->prepare('UPDATE reglas_capitulo SET valor=? WHERE nombre=?')->execute([$rules[$key]/$factor,$name]);
$texts=array_intersect_key($rules,array_flip(['nombreCapitulo','sedeHabitual','horarioHabitual']));
$db->prepare('INSERT INTO configuracion_capitulo(id,datos) VALUES(1,?) ON DUPLICATE KEY UPDATE datos=VALUES(datos)')->execute([json_encode($texts,JSON_UNESCAPED_UNICODE)]);
$db->commit(); json_out(['success'=>true,'reglas'=>$rules]);
