<?php
declare(strict_types=1);

const NETX_RULE_DEFAULTS = [
 'cuotaReferidosSemanal'=>2, 'inasistenciasPermitidas'=>2,
 'duracionPitchSegundos'=>120, 'duracionPresentacionMinutos'=>10,
 'presentacionesPorReunion'=>2, 'metaIngresoAnual'=>1,
 'nombreCapitulo'=>'Capítulo Morelia', 'sedeHabitual'=>'Morelia',
 'horarioHabitual'=>'Martes 07:45 AM - 09:30 AM'
];
const NETX_RULE_MAP = [
 'cuotaReferidosSemanal'=>['referidos_semanales',1],
 'inasistenciasPermitidas'=>['max_inasistencias',1],
 'duracionPitchSegundos'=>['duracion_pitch',60],
 'duracionPresentacionMinutos'=>['duracion_presentacion',1],
 'presentacionesPorReunion'=>['presentaciones_reunion',1],
 'metaIngresoAnual'=>['nuevos_miembros_anuales',1]
];
function netx_rules(): array {
 $rules=NETX_RULE_DEFAULTS;
 foreach(netx_db()->query('SELECT nombre,valor FROM reglas_capitulo') as $row) {
  foreach(NETX_RULE_MAP as $key=>[$name,$factor]) if($row['nombre']===$name) $rules[$key]=(int)round((float)$row['valor']*$factor);
 }
 $row=netx_db()->query('SELECT datos FROM configuracion_capitulo WHERE id=1')->fetch();
 if($row) $rules=array_replace($rules,json_decode($row['datos'],true));
 return $rules;
}
function netx_members(): array {
 $rows=netx_db()->query('SELECT m.*,c.nombre AS giro,u.correo,u.id_rol,r.nombre AS rol,o.nombre AS originador FROM miembros m JOIN categorias c ON c.id_categoria=m.id_categoria LEFT JOIN usuarios u ON u.id_usuario=m.id_usuario LEFT JOIN roles r ON r.id_rol=u.id_rol LEFT JOIN miembros o ON o.id_miembro=m.id_referido_por ORDER BY m.nombre')->fetchAll();
 $faltas=[]; $streaks=[];$originados=[];$rolling=[];$year=(int)date('Y');$today=date('Y-m-d');$since=date('Y-m-d',strtotime('-12 months'));
 foreach($rows as $row) if($row['id_referido_por']!==null&&substr((string)$row['fecha_ingreso'],0,4)===(string)$year) $originados[(int)$row['id_referido_por']]=($originados[(int)$row['id_referido_por']]??0)+1;
 foreach($rows as $row) if($row['id_referido_por']!==null&&$row['fecha_ingreso']>=$since&&$row['fecha_ingreso']<=$today) $rolling[(int)$row['id_referido_por']]=($rolling[(int)$row['id_referido_por']]??0)+1;
 foreach(netx_db()->query("SELECT m.id_miembro miembro_id,a.estado,a.tipo FROM miembros m JOIN reuniones re ON re.fecha>=COALESCE(m.fecha_ingreso,'1900-01-01') AND re.estado='Finalizada' LEFT JOIN asistencias a ON a.reunion_id=re.id AND a.miembro_id=m.id_miembro ORDER BY re.fecha DESC,re.hora_inicio DESC,re.id DESC") as $a) {
  $mid=(int)$a['miembro_id'];
  if(!isset($streaks[$mid])) $streaks[$mid]=['count'=>0,'stopped'=>false];
  if($streaks[$mid]['stopped']) continue;
  if($a['estado']==='Confirmada'&&$a['tipo']==='Presente') $streaks[$mid]['count']++;
  else $streaks[$mid]['stopped']=true;
 }
 foreach(netx_db()->query("SELECT m.id_miembro, COUNT(*) total FROM miembros m JOIN reuniones re ON re.estado='Finalizada' AND re.fecha BETWEEN GREATEST(COALESCE(m.fecha_ingreso,'1900-01-01'),DATE_SUB(CURDATE(),INTERVAL 12 MONTH)) AND CURDATE() LEFT JOIN asistencias a ON a.reunion_id=re.id AND a.miembro_id=m.id_miembro WHERE a.estado IS NULL OR a.estado<>'Confirmada' OR a.tipo='Inasistencia' GROUP BY m.id_miembro") as $r) $faltas[(int)$r['id_miembro']]=(int)$r['total'];
 return array_map(fn($m)=>[
  'id'=>(int)$m['id_miembro'],'idUsuario'=>$m['id_usuario']===null?null:(int)$m['id_usuario'],
  'nombre'=>$m['nombre'],'giro'=>$m['giro'],'empresa'=>$m['empresa']??'',
  'email'=>$m['correo']??'','telefono'=>$m['telefono']??'','fechaIngreso'=>$m['fecha_ingreso'],
  'estatus'=>$m['estatus'],'rol'=>netx_rol_label($m['rol']??'miembro'),
  'originador'=>$m['originador']??'Fundador','originadorId'=>$m['id_referido_por']===null?null:(int)$m['id_referido_por'],
  'faltasSinSuplente'=>$faltas[(int)$m['id_miembro']]??0,
  'asistenciasConsecutivas'=>$streaks[(int)$m['id_miembro']]['count']??0,
  'ingresosOriginadosAnio'=>$originados[(int)$m['id_miembro']]??0,'anioMeta'=>$year,
  'ingresosOriginados12Meses'=>$rolling[(int)$m['id_miembro']]??0,
  'avatar'=>mb_strtoupper(mb_substr($m['nombre'],0,1))
 ],$rows);
}
const NETX_PONENCIA_ESTADOS=['Pendiente','Realizada','Cancelada'];
function netx_presentation_status(array $speaker): string {
 return in_array($speaker['estadoPonencia']??null,NETX_PONENCIA_ESTADOS,true)?$speaker['estadoPonencia']:'Pendiente';
}
function netx_presentation(array $speaker,int $duration): array {
 return array_replace($speaker,['estadoPonencia'=>netx_presentation_status($speaker),'duracionMinutos'=>(int)($speaker['duracionMinutos']??$duration)]);
}
function netx_meetings(): array {
 $duration=(int)netx_rules()['duracionPresentacionMinutos'];
 $visits=[];foreach(netx_db()->query("SELECT v.reunion_id,v.nombre,v.empresa,m.nombre invitadoPor FROM visitas v JOIN miembros m ON m.id_miembro=v.anfitrion_id WHERE v.estado<>'Cancelado'") as $v)$visits[(int)$v['reunion_id']][]=['nombre'=>$v['nombre'],'empresa'=>$v['empresa'],'invitadoPor'=>$v['invitadoPor']];
 return array_map(function($r)use($visits,$duration){
  $data=json_decode($r['datos'],true);
  $data['ponentesPrincipales']=array_map(fn($s)=>netx_presentation($s,$duration),$data['ponentesPrincipales']??[]);
  return array_replace($data,['id'=>(int)$r['id'],'numero'=>(int)$r['id'],'fecha'=>$r['fecha'],
   'horaInicio'=>substr($r['hora_inicio'],0,5),'horaFin'=>substr($r['hora_fin'],0,5),
   'sede'=>$r['sede'],'estado'=>$r['estado'],'invitadosRegistrados'=>$visits[(int)$r['id']]??[]]);
 },netx_db()->query('SELECT * FROM reuniones ORDER BY fecha DESC,hora_inicio DESC,id DESC')->fetchAll());
}
// La cola usa todas las asignaciones vigentes: evita repetir al programar varias reuniones.
function netx_rotation(int $exclude=0): array {
 $members=array_values(array_filter(netx_members(),fn($m)=>$m['estatus']==='Activo'));
 $last=[];
 foreach(netx_meetings() as $meeting) {
  if($meeting['id']===$exclude) continue;
  foreach($meeting['ponentesPrincipales']??[] as $speaker) {
   if(netx_presentation_status($speaker)==='Cancelada')continue;
   // Orden de asignación, no fecha de la sesión: también rota al programar fuera de orden.
   $mid=(int)$speaker['miembroId'];$last[$mid]=max($last[$mid]??0,$meeting['id']);
  }
 }
 usort($members,fn($a,$b)=>(($last[$a['id']]??0)<=>($last[$b['id']]??0))?:($a['id']<=>$b['id']));
 return array_map(fn($m)=>['miembroId'=>$m['id'],'nombre'=>$m['nombre'],'tema'=>'Presentación de empresa'],$members);
}
function netx_attendance(): array {
 return array_map(fn($r)=>[
  'reunionId'=>(int)$r['reunion_id'],'miembroId'=>(int)$r['miembro_id'],
  'estado'=>$r['estado'],'tipo'=>$r['tipo'],'horaRegistro'=>$r['hora_registro'],
  'suplente'=>$r['suplente'],'pitchRealizado'=>(bool)$r['pitch_realizado'],'pitchTiempoSeg'=>(int)$r['pitch_tiempo_seg']
  ,'puntualidad'=>$r['puntualidad'],'causa'=>$r['causa'],'observaciones'=>$r['observaciones']
 ],netx_db()->query('SELECT * FROM asistencias')->fetchAll());
}
function netx_referrals(): array {
 return array_map(fn($r)=>[
  'id'=>(int)$r['id'],'generadorId'=>(int)$r['id_generador'],'receptorId'=>(int)$r['id_receptor'],
  'generadorNombre'=>$r['generador_nombre'],'receptorNombre'=>$r['receptor_nombre'],
  'prospectoNombre'=>$r['prospecto_nombre'],'prospectoEmpresa'=>$r['prospecto_empresa'],
  'estado'=>$r['estado'],'montoGanado'=>(float)$r['monto_ganado'],'fechaRegistro'=>$r['fecha_registro'],'fechaActualizacion'=>$r['fecha_actualizacion'],
  'giroRequerido'=>$r['giro_requerido'],'giroReceptor'=>$r['giro_receptor']
 ],netx_db()->query('SELECT ref.*,g.nombre generador_nombre,rc.nombre receptor_nombre,c.nombre giro_receptor FROM referidos ref JOIN miembros g ON g.id_miembro=ref.id_generador JOIN miembros rc ON rc.id_miembro=ref.id_receptor JOIN categorias c ON c.id_categoria=rc.id_categoria ORDER BY ref.fecha_registro DESC,ref.id DESC')->fetchAll());
}
function netx_body(): array {
 if(stripos($_SERVER['CONTENT_TYPE']??'','application/json')===false) json_out(['success'=>false,'message'=>'Se esperaba application/json.'],415);
 try { $data=json_decode(file_get_contents('php://input'),true,64,JSON_THROW_ON_ERROR); }
 catch(JsonException $e) { json_out(['success'=>false,'message'=>'JSON inválido.'],400); }
 if(!is_array($data)||array_is_list($data)) json_out(['success'=>false,'message'=>'Se esperaba un objeto JSON.'],400);
 return $data;
}
function netx_field(array $data,string $key,int $max,bool $required=true): string {
 if(isset($data[$key])&&!is_scalar($data[$key])) json_out(['success'=>false,'message'=>"Campo inválido: $key."],422);
 $value=trim((string)($data[$key]??''));
 if(($required&&$value==='')||mb_strlen($value)>$max) json_out(['success'=>false,'message'=>"Revisa el campo $key (máximo $max caracteres)."],422);
 return $value;
}
function netx_int(mixed $value,int $min,int $max,string $name): int {
 if(filter_var($value,FILTER_VALIDATE_INT)===false||$value<$min||$value>$max) json_out(['success'=>false,'message'=>"Valor inválido: $name."],422);
 return (int)$value;
}
