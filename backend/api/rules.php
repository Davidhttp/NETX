<?php
declare(strict_types=1);
require_once __DIR__.'/_bootstrap.php';
require_once __DIR__.'/../domain.php';
$u=netx_require_login();if(netx_external($u))json_out(['success'=>false,'message'=>'Acceso no permitido.'],403);
if($_SERVER['REQUEST_METHOD']==='GET') json_out(['success'=>true,'reglas'=>netx_rules()]);
if($_SERVER['REQUEST_METHOD']!=='PUT') json_out(['success'=>false,'message'=>'Método no permitido.'],405);
netx_require_role('administrador');
$data=netx_body();$db=netx_db();$db->beginTransaction();$db->query('SELECT id FROM configuracion_capitulo WHERE id=1 FOR UPDATE')->fetch();$rules=netx_rules();
foreach(NETX_RULE_MAP as $key=>$map) $rules[$key]=netx_int($data[$key]??null,$key==='inasistenciasPermitidas'?0:1,$key==='duracionPitchSegundos'?3600:1000,$key);
if(isset($rules['politicaSanciones']['faltas'][0])&&$rules['politicaSanciones']['faltas'][0]<=$rules['inasistenciasPermitidas'])json_out(['success'=>false,'message'=>'Ajusta primero la escalera de sanciones: su advertencia debe comenzar después de las inasistencias permitidas.'],422);
foreach(['nombreCapitulo','sedeHabitual','horarioHabitual'] as $key) $rules[$key]=netx_field($data,$key,200);
$rules['capacidadLugar']=netx_int($data['capacidadLugar']??($rules['capacidadLugar']??40),1,10000,'capacidad de la sede');
$rules['diasRecordatorio']=netx_int($data['diasRecordatorio']??($rules['diasRecordatorio']??1),0,30,'anticipación de recordatorios');
foreach(NETX_RULE_MAP as $key=>[$name,$factor]) $db->prepare('UPDATE reglas_capitulo SET valor=? WHERE nombre=?')->execute([$rules[$key]/$factor,$name]);
$previous=json_decode($db->query('SELECT datos FROM configuracion_capitulo WHERE id=1 FOR UPDATE')->fetchColumn()?:'{}',true);
$texts=array_replace($previous,array_intersect_key($rules,array_flip(['nombreCapitulo','sedeHabitual','horarioHabitual','capacidadLugar','diasRecordatorio'])));
$db->prepare('INSERT INTO configuracion_capitulo(id,datos) VALUES(1,?) ON DUPLICATE KEY UPDATE datos=VALUES(datos)')->execute([json_encode($texts,JSON_UNESCAPED_UNICODE)]);
$db->commit(); json_out(['success'=>true,'reglas'=>$rules]);
