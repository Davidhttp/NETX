<?php
declare(strict_types=1);
require_once __DIR__.'/_bootstrap.php';$u=netx_require_login();$db=netx_db();if(netx_external($u))json_out(['success'=>false,'message'=>'Reportes reservados a socios y directiva.'],403);
$defaults=['asistencia'=>20,'referidos'=>25,'invitados'=>15,'negocios'=>25,'presentaciones'=>10,'crecimiento'=>5];$rules=netx_rules();$weights=$rules['pesosDesempeno']??$defaults;$goals=$rules['metasDesempeno']??['negocios'=>10000,'invitados'=>1,'presentaciones'=>1];
if($_SERVER['REQUEST_METHOD']==='POST'){
 netx_require_role('administrador');$d=netx_body();$clean=[];foreach($defaults as $key=>$value)$clean[$key]=netx_int($d['pesos'][$key]??null,0,100,$key);if(array_sum($clean)!==100)json_out(['success'=>false,'message'=>'Los pesos deben sumar 100.'],422);
 $meta=[];foreach($goals as $key=>$value)$meta[$key]=netx_int($d['metas'][$key]??null,1,100000000,$key);
 $db->beginTransaction();$cfg=json_decode($db->query('SELECT datos FROM configuracion_capitulo WHERE id=1 FOR UPDATE')->fetchColumn()?:'{}',true);$cfg['pesosDesempeno']=$clean;$cfg['metasDesempeno']=$meta;$db->prepare('UPDATE configuracion_capitulo SET datos=? WHERE id=1')->execute([json_encode($cfg)]);netx_audit('Configurar índice','reglas',1,['pesos'=>$clean,'metas'=>$meta]);$db->commit();json_out(['success'=>true]);
}
if($_SERVER['REQUEST_METHOD']!=='GET')json_out(['success'=>false,'message'=>'Método no permitido.'],405);
$from=netx_date($_GET['desde']??date('Y-m-01'));$to=netx_date($_GET['hasta']??date('Y-m-d'));if($from>$to||$to>date('Y-m-d'))json_out(['success'=>false,'message'=>'El periodo debe terminar hoy o antes, y comenzar antes de su fin.'],422);
$all=netx_directiva($u);$members=array_values(array_filter(netx_members(),fn($m)=>$all||$m['id']===($u['idMiembro']??0)));$meetings=netx_meetings();$attendance=netx_attendance();$refs=netx_referrals();$visits=$db->query('SELECT v.*,r.fecha FROM visitas v JOIN reuniones r ON r.id=v.reunion_id')->fetchAll();$rows=[];
$in=fn($date)=>substr((string)$date,0,10)>=$from&&substr((string)$date,0,10)<=$to;$weeks=max(1,(int)ceil(((new DateTimeImmutable($from))->diff(new DateTimeImmutable($to))->days+1)/7));
foreach($members as $m){
 $sessions=array_values(array_filter($meetings,fn($r)=>$r['estado']==='Finalizada'&&$in($r['fecha'])&&$r['fecha']>=($m['fechaIngreso']??'1900-01-01')));$ids=array_column($sessions,'id');
 $present=count(array_filter($attendance,fn($a)=>$a['miembroId']===$m['id']&&in_array($a['reunionId'],$ids,true)&&$a['estado']==='Confirmada'&&in_array($a['tipo'],['Presente','Suplente'],true)));
 $issued=count(array_filter($refs,fn($r)=>$r['generadorId']===$m['id']&&$in($r['fechaRegistro'])));$won=array_filter($refs,fn($r)=>$r['receptorId']===$m['id']&&$r['estado']==='Ganado'&&$in($r['fechaActualizacion']??$r['fechaRegistro']));$amount=array_sum(array_map(fn($r)=>(int)round($r['montoGanado']*100),$won));
 $guests=count(array_filter($visits,fn($v)=>(int)$v['anfitrion_id']===$m['id']&&$v['estado']!=='Cancelado'&&$in($v['fecha'])));$talks=0;foreach($sessions as $session)foreach($session['ponentesPrincipales']??[] as $s)if($s['miembroId']===$m['id'])$talks++;
 $ratios=['asistencia'=>count($ids)?$present/count($ids):0,'referidos'=>$issued/($weeks*$rules['cuotaReferidosSemanal']),'invitados'=>$guests/$goals['invitados'],'negocios'=>$amount/($goals['negocios']*100),'presentaciones'=>$talks/$goals['presentaciones'],'crecimiento'=>$m['ingresosOriginados12Meses']/$rules['metaIngresoAnual']];$score=0;foreach($weights as $k=>$w)$score+=min(1,max(0,$ratios[$k]))*$w;
 $rows[]=['miembroId'=>$m['id'],'nombre'=>$m['nombre'],'estatus'=>$m['estatus'],'sesiones'=>count($ids),'asistencias'=>$present,'referidos'=>$issued,'invitados'=>$guests,'negocio_centavos'=>$amount,'presentaciones'=>$talks,'originados12Meses'=>$m['ingresosOriginados12Meses'],'indice'=>round($score,2),'componentes'=>$ratios];
}
$charges=netx_charge_rows($all?null:(int)($u['idMiembro']??0));$balance=array_sum(array_column($charges,'saldo_centavos'));$overdue=array_sum(array_map(fn($c)=>$c['vencimiento']<date('Y-m-d')?$c['saldo_centavos']:0,$charges));
if(($_GET['formato']??'')==='csv'){
 header('Content-Type: text/csv; charset=utf-8');header('Content-Disposition: attachment; filename="NETX-reporte.csv"');echo "\xEF\xBB\xBF";$out=fopen('php://output','w');
 $write=function(array $values)use($out){fputcsv($out,array_map(fn($v)=>is_string($v)&&preg_match('/^[=+@\-\t\r]/',$v)?"'".$v:$v,$values),',','"','');};
 if(($_GET['tipo']??'')==='cuentas'){$write(['Socio','Cargo','Concepto','Periodo','Vencimiento','Importe MXN','Pagado MXN','Saldo MXN','Anulado']);foreach($charges as $c)$write([$c['miembro'],$c['id'],$c['concepto_nombre'],$c['periodo'],$c['vencimiento'],$c['importe_centavos']/100,$c['pagado_centavos']/100,$c['saldo_centavos']/100,$c['anulado']?'Sí':'No']);}
 else{$write(['Periodo desde','Periodo hasta','Socio','Asistencias','Sesiones','Referidos','Invitados','GNC MXN','Presentaciones','Originados últimos 12 meses','Índice']);foreach($rows as $r)$write([$from,$to,$r['nombre'],$r['asistencias'],$r['sesiones'],$r['referidos'],$r['invitados'],$r['negocio_centavos']/100,$r['presentaciones'],$r['originados12Meses'],$r['indice']]);}
 fclose($out);exit;
}
$trainings=[];$pitches=[];$byId=array_column($meetings,null,'id');$names=array_column(netx_members(),'nombre','id');
foreach($meetings as $m)if($in($m['fecha'])&&($m['capacitacion']['tema']??'')!=='')$trainings[]=['reunionId'=>$m['id'],'fecha'=>$m['fecha'],'estado'=>$m['estado']]+$m['capacitacion'];
foreach($attendance as $a){$m=$byId[$a['reunionId']]??null;if(!$m||!$in($m['fecha'])||(!$all&&$a['miembroId']!==($u['idMiembro']??0)))continue;$pitches[]=['nombre'=>$names[$a['miembroId']]??'Socio','fecha'=>$m['fecha'],'reunionId'=>$m['id']]+$a;}
json_out(['success'=>true,'desde'=>$from,'hasta'=>$to,'filas'=>$rows,'capacitaciones'=>$trainings,'pitches'=>$pitches,'pesos'=>$weights,'metas'=>$goals,'saldo_centavos'=>$balance,'vencido_centavos'=>$overdue,'alcance'=>$all?'Capítulo':'Personal','puedeAdministrar'=>netx_admin($u),'puedeAuditar'=>netx_directiva($u),'definicion'=>'Índice de 0 a 100. Cada componente se limita al 100% de su meta; asistencia sin sesiones vale 0. Referidos: meta semanal por semanas de siete días del periodo; invitados/presentaciones/GNC: metas configuradas para el periodo; crecimiento: últimos doce meses. El índice orienta y no aplica sanciones.']);
