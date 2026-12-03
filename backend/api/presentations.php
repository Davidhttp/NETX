<?php
declare(strict_types=1);
require_once __DIR__.'/_bootstrap.php';
require_once __DIR__.'/../domain.php';
netx_require_login();
if($_SERVER['REQUEST_METHOD']!=='POST') json_out(['success'=>false,'message'=>'Método no permitido.'],405);
netx_require_role('administrador','coordinador');
$data=netx_body();$source=netx_int($data['id']??null,1,PHP_INT_MAX,'reunión origen');$target=netx_int($data['destinoId']??null,1,PHP_INT_MAX,'reunión destino');
$member=netx_int($data['miembroId']??null,1,PHP_INT_MAX,'ponente');$replacement=netx_int($data['reemplazoId']??null,1,PHP_INT_MAX,'ponente de intercambio');
if($source===$target||$member===$replacement) json_out(['success'=>false,'message'=>'Selecciona otra reunión y otro ponente para intercambiar los turnos.'],422);
$db=netx_db();$db->beginTransaction();$db->query('SELECT id FROM configuracion_capitulo WHERE id=1 FOR UPDATE')->fetch();
$active=$db->prepare('SELECT COUNT(*) FROM miembros WHERE id_miembro IN (?,?) AND activo=1');$active->execute([$member,$replacement]);if((int)$active->fetchColumn()!==2) json_out(['success'=>false,'message'=>'Ambos ponentes deben ser socios activos.'],422);
$st=$db->prepare('SELECT * FROM reuniones WHERE id IN (?,?) ORDER BY id FOR UPDATE');$st->execute([$source,$target]);$rows=[];
foreach($st as $row) $rows[(int)$row['id']]=$row;
if(count($rows)!==2) json_out(['success'=>false,'message'=>'Una reunión ya no está disponible.'],404);
foreach($rows as $row) if($row['estado']==='Finalizada') json_out(['success'=>false,'message'=>'No se puede alterar el historial de una reunión finalizada.'],409);
$a=json_decode($rows[$source]['datos'],true);$b=json_decode($rows[$target]['datos'],true);
$ai=array_search($member,array_column($a['ponentesPrincipales']??[],'miembroId'),true);$bi=array_search($replacement,array_column($b['ponentesPrincipales']??[],'miembroId'),true);
if($ai===false||$bi===false||in_array($replacement,array_column($a['ponentesPrincipales'],'miembroId'),true)||in_array($member,array_column($b['ponentesPrincipales'],'miembroId'),true)) json_out(['success'=>false,'message'=>'Los turnos cambiaron o generarían un ponente repetido. Recarga el historial.'],409);
[$a['ponentesPrincipales'][$ai],$b['ponentesPrincipales'][$bi]]=[$b['ponentesPrincipales'][$bi],$a['ponentesPrincipales'][$ai]];
$entry=['fecha'=>date('Y-m-d H:i:s'),'origenId'=>$source,'destinoId'=>$target,'miembroId'=>$member,'reemplazoId'=>$replacement];
foreach([$source=>$a,$target=>$b] as $id=>$value) {$value['reprogramaciones'][]=$entry;$db->prepare('UPDATE reuniones SET datos=? WHERE id=?')->execute([json_encode($value,JSON_UNESCAPED_UNICODE),$id]);}
$db->commit();json_out(['success'=>true,'message'=>'Turnos intercambiados; ambas reuniones conservan sus presentaciones.']);
