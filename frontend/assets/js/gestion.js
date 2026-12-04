(() => {
 'use strict';
 const module=document.body.dataset.module;
 const endpoint={finanzas:'finance.php',cumplimiento:'compliance.php',invitados:'guests.php',notificaciones:'notifications.php',reportes:'reports.php',usuarios:'users.php'}[module];
 const user=window.NetxAuth.user,admin=window.NetxAuth.tiene('administrador');
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const money=n=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(Number(n||0)/100);
 const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const members=()=>window.NetxStore.getMembers().filter(m=>m.estatus==='Activo').map(m=>[m.id,m.nombre]);
 const select=(name,label,values,required=true)=>({name,label,values,required});
 const input=(name,label,type='text',value='',extra={})=>({name,label,type,value,...extra});
 const stats=items=>`<div class="gestion-stats">${items.map(([label,value])=>`<div class="gestion-stat"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`).join('')}</div>`;
 const table=(title,headers,rows)=>`<section class="gestion-panel"><h2>${esc(title)}</h2><div class="table-responsive"><table class="table align-middle"><caption>${esc(title)}</caption><thead><tr>${headers.map(h=>`<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.length?rows.map(row=>`<tr>${row.map(cell=>`<td>${cell}</td>`).join('')}</tr>`).join(''):`<tr><td colspan="${headers.length}" class="text-muted">No hay registros.</td></tr>`}</tbody></table></div></section>`;
 const button=(label,attr)=>`<button type="button" class="btn btn-sm btn-outline-primary" ${attr}>${esc(label)}</button>`;
 const actionLink=(label,url)=>`<a class="btn btn-sm btn-outline-primary" href="${esc(url)}">${esc(label)}</a>`;
 function field(f,prefix){
  const id=prefix+'-'+f.name,req=f.required===false?'':'required';
  if(f.type==='hidden')return `<input type="hidden" name="${f.name}" value="${esc(f.value)}">`;
  const attrs=`id="${id}" name="${f.name}" ${req} ${f.min!==undefined?`min="${f.min}"`:''} ${f.max!==undefined?`max="${f.max}"`:''} ${f.step?`step="${f.step}"`:''}`;
  let control=f.values?`<select class="form-select" ${attrs}><option value="">Seleccionar…</option>${f.values.map(([v,t])=>`<option value="${esc(v)}" ${String(f.value??'')===String(v)?'selected':''}>${esc(t)}</option>`).join('')}</select>`:f.type==='textarea'?`<textarea class="form-control" ${attrs} maxlength="2000" rows="3">${esc(f.value)}</textarea>`:`<input class="form-control" type="${f.type||'text'}" ${attrs} value="${esc(f.value)}" maxlength="${f.type==='password'?200:500}" ${f.type==='password'?'autocomplete="new-password" minlength="10"':''}>`;
  return `<div><label class="form-label" for="${id}">${esc(f.label)}</label>${control}${f.hint?`<div class="form-text">${esc(f.hint)}</div>`:''}</div>`;
 }
 function form(id,title,fields,submit='Guardar',note=''){
  return `<details class="gestion-panel" id="panel-${id}"><summary>${esc(title)}</summary>${note?`<p class="gestion-muted">${esc(note)}</p>`:''}<form id="${id}"><div class="gestion-fields">${fields.map(f=>field(f,id)).join('')}</div><p class="text-danger" data-form-error role="alert"></p><button type="submit" class="btn btn-primary">${esc(submit)}</button></form></details>`;
 }
 let data={},filters='';
 async function load(){
  const refresh=document.getElementById('gestionRefresh');refresh.disabled=true;
  try{data=await window.NetxStore.request(endpoint+filters);render();document.getElementById('gestionError').classList.add('d-none');}
  catch(error){showError(error.message);}finally{refresh.disabled=false;}
 }
 function showError(message){const e=document.getElementById('gestionError');e.textContent=message;e.classList.remove('d-none');}
 function finance(){
  const t=data.totales;let html=stats([['Cargos vigentes',money(t.cargos_centavos)],['Pagos aplicados',money(t.pagos_centavos)],['Saldo pendiente',money(t.saldo_centavos)],['Saldo vencido',money(t.vencido_centavos)]]);
  html+=`<div class="gestion-actions">${actionLink('Descargar estado de cuenta CSV','../backend/api/reports.php?formato=csv&tipo=cuentas')}</div>`;
  if(data.puedeAdministrar){
   html+=form('concepto','Crear o editar concepto',[input('id','','hidden'),input('nombre','Concepto'),select('periodicidad','Periodicidad',['Eventual','Semanal','Mensual','Anual'].map(x=>[x,x])),input('importe','Importe MXN','number','',{min:.01,step:.01}),input('inicio','Inicio de vigencia','date',today()),input('fin','Fin de vigencia (opcional)','date','',{required:false}),{...select('activo','Estado',[['1','Activo'],['0','Inactivo']]),value:'1'}],'Guardar concepto','Los cambios al concepto no modifican importes de cargos ya emitidos.');
   html+=form('cargo','Asignar cargo',[select('conceptoId','Concepto',data.conceptos.filter(c=>Number(c.activo)).map(c=>[c.id,`${c.nombre} · ${money(c.importe_centavos)} · ${c.periodicidad}`])),select('miembroId','Socio',members()),input('periodo','Periodo','text',today().slice(0,7),{hint:'Mensual: AAAA-MM · anual: AAAA · semanal: AAAA-W01 · eventual: clave del evento.'}),input('vencimiento','Vencimiento','date',today())],'Emitir cargo','Se bloquean cargos duplicados para el mismo socio, concepto y periodo.');
   html+=form('pago','Registrar abono o pago',[select('cargoId','Cargo con saldo',data.cargos.filter(c=>c.saldo_centavos>0&&!c.anulado).map(c=>[c.id,`#${c.id} · ${c.miembro} · ${c.concepto_nombre} · saldo ${money(c.saldo_centavos)}`])),input('importe','Importe MXN','number','',{min:.01,step:.01}),input('fecha','Fecha del pago','date',today(),{max:today()}),select('metodo','Método',[['Efectivo','Efectivo'],['Transferencia','Transferencia']]),input('referencia','Referencia o recibo')],'Registrar pago','Se admiten abonos parciales. No se puede abonar más que el saldo pendiente.');
  }
  html+=table('Estado de cuenta',['Socio','Cargo / periodo','Vencimiento','Importe','Pagado','Saldo','Estado','Acción'],data.cargos.map(c=>[esc(c.miembro),`#${c.id} · ${esc(c.concepto_nombre)}<br>${esc(c.periodo)}`,esc(c.vencimiento),money(c.importe_centavos),money(c.pagado_centavos),money(c.saldo_centavos),c.anulado?'Anulado':c.saldo_centavos===0?'Pagado':c.vencimiento<today()?'Vencido':'Pendiente',data.puedeAdministrar&&!c.anulado?button('Anular',`data-anular-cargo="${c.id}"`):'—']));
  html+=table('Historial de pagos',['Recibo','Socio','Concepto','Fecha','Método / referencia','Importe','Estado','Acción'],data.pagos.map(p=>[`#${p.id}`,esc(p.miembro),esc(p.concepto_nombre),esc(p.fecha),`${esc(p.metodo)} · ${esc(p.referencia)}`,money(p.importe_centavos),Number(p.anulado)?'Anulado':'Aplicado',data.puedeAdministrar&&!Number(p.anulado)?button('Anular',`data-anular-pago="${p.id}"`):'—']));
  if(data.puedeAdministrar)html+=table('Conceptos de cobro',['Concepto','Periodicidad','Importe','Vigencia','Estado','Acción'],data.conceptos.map(c=>[esc(c.nombre),esc(c.periodicidad),money(c.importe_centavos),`${esc(c.inicio)} · ${esc(c.fin||'Sin fin')}`,Number(c.activo)?'Activo':'Inactivo',button('Editar',`data-concepto="${c.id}"`)]));return html;
 }
 function compliance(){
  let html=stats([['Abiertas',data.incidencias.filter(i=>i.estado==='Abierta').length],['Aplicadas',data.incidencias.filter(i=>i.estado==='Aplicada').length],['Resueltas o revocadas',data.incidencias.filter(i=>['Resuelta','Revocada'].includes(i.estado)).length]]);
  if(data.puedeAdministrar){
   html+=`<section class="gestion-panel"><h2>Evaluación de reglas</h2><p>Calcula faltas de los últimos doce meses y días de adeudo. Crea propuestas con evidencia; suspensiones y bajas requieren resolución de la directiva.</p>${button('Evaluar cumplimiento','id="evaluarCumplimiento"')}</section>`;
   html+=form('incidencia','Abrir incidencia',[select('miembroId','Socio',window.NetxStore.getMembers().map(m=>[m.id,m.nombre])),select('nivel','Nivel',['Advertencia','Sanción','Suspensión','Baja propuesta'].map(x=>[x,x])),input('regla','Regla infringida'),input('motivo','Motivo','textarea'),input('evidencia','Evidencia y referencia','textarea')],'Registrar incidencia');
   html+=form('resolver','Resolver o ratificar incidencia',[select('id','Incidencia',data.incidencias.filter(i=>['Abierta','Aplicada'].includes(i.estado)).map(i=>[i.id,`#${i.id} · ${i.miembro} · ${i.nivel} · ${i.estado}`])),select('estado','Resolución',[['Aplicada','Aplicar / ratificar'],['Resuelta','Cerrar con resolución'],['Revocada','Revocar']]),input('resolucion','Justificación de la decisión','textarea')],'Confirmar resolución','Aplicar una suspensión o baja cambia el acceso del socio. Revocar intenta reactivar únicamente si no hay otras sanciones aplicadas y el giro sigue disponible.');
   if(admin)html+=form('politica','Configurar escalera disciplinaria',Object.entries(data.politica).flatMap(([k,values])=>values.map((v,i)=>input(`${k}_${i}`,`${k==='faltas'?'Faltas':'Días de adeudo'} · ${['Advertencia','Sanción','Suspensión','Baja propuesta'][i]}`,'number',v,{min:1,max:1000}))),'Guardar umbrales','Los cuatro umbrales de cada regla deben aumentar. Las evaluaciones se conservan para revisión.');
  }
  html+=table('Historial de cumplimiento',['Socio','Nivel / regla','Motivo y evidencia','Estado','Responsable','Resolución'],data.incidencias.map(i=>[esc(i.miembro),`${esc(i.nivel)}<br><small>${esc(i.regla)}</small>`,`<details><summary>${esc(i.motivo)}</summary><p>${esc(i.evidencia)}</p><small>${esc(i.creado)}</small></details>`,esc(i.estado),esc(i.responsable),`${esc(i.resolucion||'Pendiente')}<br><small>${esc(i.resueltoPor||'')} ${esc(i.resuelto||'')}</small>`]));return html;
 }
 function guests(){
  const open=data.reuniones.filter(m=>m.estado!=='Finalizada');const external=['invitado','prospecto'].includes(user.rolClave);
  let html=stats([['Mis registros visibles',data.visitas.length],['Asistieron',data.visitas.filter(v=>v.asistencia==='Presente').length],['Prospectos',data.visitas.filter(v=>v.estado==='Prospecto').length],['Incorporados',data.visitas.filter(v=>v.estado==='Convertido').length]]);
  const fields=[select('reunionId','Reunión',open.map(m=>[m.id,`#${m.id} · ${m.fecha} · ${m.sede} · ${m.disponibles} lugares`]))];
  if(data.puedeAdministrar||external)fields.push(select('anfitrionId','Socio anfitrión',data.anfitriones.map(m=>[m.id,`${m.nombre} · ${m.empresa}`])));
  if(!external)fields.push(input('nombre','Nombre del invitado'),input('email','Correo','email'));
  fields.push(input('empresa','Empresa'),input('giro','Giro comercial'),input('telefono','Teléfono','tel'));
  html+=form('visita',external?'Registrar mi visita':'Invitar una persona',fields,'Registrar invitación',external?'Tu nombre y correo se toman de tu cuenta. Solo podrás consultar tus propias visitas.':'Los socios activos reservan un lugar. El sistema comprueba el cupo restante antes de guardar.');
  html+=table('Cupo de las reuniones',['Reunión','Sede','Capacidad','Socios reservados','Invitados','Disponibles'],open.map(m=>[`#${m.id} · ${esc(m.fecha)}`,esc(m.sede),m.capacidad,m.sociosReservados,m.invitados,m.disponibles]));
  html+=table('Invitados y seguimiento',['Invitado','Empresa / giro','Reunión','Anfitrión','Contacto','Estado','Acciones'],data.visitas.map(v=>[esc(v.nombre),`${esc(v.empresa)}<br>${esc(v.giro)}`,`#${v.reunion_id} · ${esc(v.fecha)}`,esc(v.anfitrion),`${esc(v.email)}<br>${esc(v.telefono)}`,`${esc(v.estado)}<br><small>Asistencia: ${esc(v.asistencia)}</small>`,['Cancelado','Convertido'].includes(v.estado)?'—':`${data.puedeAdministrar?['Confirmado','Asistio','Inasistencia','Prospecto'].filter(s=>s!==v.estado).map(s=>button(s,`data-visita="${v.id}" data-state="${s}"`)).join(''):''}${button('Cancelar',`data-visita="${v.id}" data-state="Cancelado"`)}${data.puedeConvertir?actionLink('Incorporar como socio','miembros.html?invitado='+v.id):''}`]));return html;
 }
 function notices(){
  const unread=data.notificaciones.filter(n=>!Number(n.leida));let html=stats([['Sin leer',unread.length],['Correos en buzón local',data.correos.filter(c=>c.estado==='Local').length],['Correos pendientes',data.correos.filter(c=>['Pendiente','Error'].includes(c.estado)).length]]);
  html+=`<section class="gestion-panel"><h2>Canal de correo</h2><p>${data.transporte==='local'?'Buzón local: los mensajes se guardan aquí y no se envían por Internet. Puedes abrirlos o descargar el archivo de correo.':'Envío SMTP: la entrega y los errores aparecen en el historial.'}</p><div class="gestion-actions">${button('Marcar todos como leídos','data-read="0"')}${button('Actualizar recordatorios','id="crearRecordatorios"')}${data.puedeAdministrar?button('Procesar cola de correo','id="procesarCorreo"'):''}</div></section>`;
  html+=table('Mis avisos',['Fecha','Categoría','Mensaje','Estado','Acción'],data.notificaciones.map(n=>[esc(n.creado),esc(n.categoria),`<a href="${esc(n.href)}">${esc(n.texto)}</a>`,Number(n.leida)?'Leído':'Sin leer',Number(n.leida)?'—':button('Marcar leído',`data-read="${n.id}"`)]));
  html+=`<details class="gestion-panel"><summary>Preferencias de avisos</summary><form id="preferencias"><div class="table-responsive"><table class="table"><thead><tr><th>Tipo</th><th>Aviso interno</th><th>Correo</th></tr></thead><tbody>${data.categorias.map(c=>`<tr><td>${esc(c)}</td>${['interno','correo'].map(k=>`<td><input type="checkbox" class="form-check-input" name="${c}_${k}" aria-label="${esc(c)} ${k}" ${(data.preferencias[c]?.[k]??true)?'checked':''}></td>`).join('')}</tr>`).join('')}</tbody></table></div><p data-form-error role="alert" class="text-danger"></p><button type="submit" class="btn btn-primary">Guardar preferencias</button></form></details>`;
  html+=`<section class="gestion-panel"><h2>${data.puedeAdministrar?'Buzón del capítulo':'Mi buzón'}</h2>${data.correos.map(c=>`<details class="mb-3"><summary>#${c.id} · ${esc(c.asunto)} · ${esc(c.destinatario)} · ${esc(c.estado)}</summary><p class="gestion-muted">${esc(c.creado)} · intentos ${c.intentos}${c.error?' · '+esc(c.error):''}</p><div class="gestion-mail">${esc(c.cuerpo)}</div>${actionLink('Descargar correo .eml','../backend/api/notifications.php?eml='+c.id)}</details>`).join('')||'<p class="text-muted">Todavía no hay correos.</p>'}</section>`;return html;
 }
 const roleLabel=r=>({administrador:'Administrador del capítulo',administrador_general:'Administrador general',presidente:'Presidente / director',coordinador:'Coordinador',miembro:'Miembro',invitado:'Invitado',prospecto:'Prospecto'}[r]||r);
 function users(){
  let html=form('usuario','Crear o editar cuenta',[input('id','','hidden'),input('nombre','Nombre'),input('email','Correo','email'),input('password','Contraseña inicial o nueva','password','',{required:true}),select('rol','Rol',data.roles.map(r=>[r,roleLabel(r)])),{...select('activo','Acceso',[['1','Activo'],['0','Inactivo']]),value:'1'}],'Guardar cuenta','Para crear socios con giro usa Gestión de Miembros. Invitados y prospectos tienen acceso limitado. En edición deja la contraseña vacía para conservarla.');
  html+=table('Cuentas y permisos',['Nombre','Correo','Rol','Ficha de socio','Acceso','Acción'],data.usuarios.map(u=>[esc(u.nombre),esc(u.email),esc(roleLabel(u.rol)),u.miembroId?'#'+u.miembroId:'Sin ficha',Number(u.activo)?'Activo':'Inactivo',button('Editar',`data-user="${u.id}"`)]));return html;
 }
 function reports(){
  let html=stats([['Alcance',data.alcance],['Socios en reporte',data.filas.length],['GNC del periodo',money(data.filas.reduce((n,r)=>n+r.negocio_centavos,0))],['Saldo pendiente',money(data.saldo_centavos)],['Saldo vencido',money(data.vencido_centavos)],['Crecimiento · últimos 12 meses',`${data.crecimiento.incorporaciones} / ${data.crecimiento.meta} · ${data.crecimiento.porcentaje}%`]]);
  html+=`<section class="gestion-panel"><h2>Periodo del reporte</h2><form id="periodo"><div class="gestion-fields">${field(input('desde','Desde','date',data.desde),'periodo')}${field(input('hasta','Hasta','date',data.hasta,{max:today()}),'periodo')}</div><p data-form-error class="text-danger" role="alert"></p><button class="btn btn-primary" type="submit">Consultar</button>${actionLink('Exportar indicadores CSV','../backend/api/reports.php'+(filters||'?')+(filters?'&':'')+'formato=csv')}${actionLink('Exportar estados de cuenta CSV','../backend/api/reports.php?formato=csv&tipo=cuentas')}</form></section>`;
  html+=table('Indicadores del periodo',['Socio','Asistencia','Referidos','Invitados','GNC','Ponencias','Nuevos socios (12 meses)','Índice / 100'],data.filas.map(r=>[esc(r.nombre),`${r.asistencias} / ${r.sesiones}`,r.referidos,r.invitados,money(r.negocio_centavos),r.presentaciones,r.originados12Meses,r.indice]));
  html+=table('Historial de capacitaciones',['Fecha','Reunión','Tema','Ponente externo','Duración','Material'],(data.capacitaciones||[]).map(c=>[esc(c.fecha),'#'+c.reunionId,esc(c.tema),esc(c.instructor),(c.duracionMinutos||10)+' min',/^https?:\/\//i.test(c.material||'')?`<a href="${esc(c.material)}" target="_blank" rel="noopener noreferrer">Abrir material</a>`:'Sin material']));
  html+=table('Historial de pitch y asistencia',['Socio','Fecha / reunión','Asistencia','Puntualidad','Pitch','Tiempo','Observaciones'],(data.pitches||[]).map(a=>[esc(a.nombre),`${esc(a.fecha)} · #${a.reunionId}`,`${esc(a.tipo)} · ${esc(a.estado)}`,esc(a.puntualidad),a.pitchRealizado?'Realizado':a.tipo==='Presente'?'Sin pitch registrado':'No aplica',a.pitchTiempoSeg+' s',`${esc(a.causa)} ${esc(a.observaciones)}`]));
  html+=`<section class="gestion-panel"><h2>Cómo se calcula el índice</h2><p>${esc(data.definicion)}</p><ul>${Object.entries(data.pesos).map(([k,v])=>`<li>${esc(k)}: ${v}%</li>`).join('')}</ul></section>`;
  if(data.puedeAdministrar)html+=form('pesos','Configurar índice y metas',[...Object.entries(data.pesos).map(([k,v])=>input('peso_'+k,'Peso % · '+k,'number',v,{min:0,max:100})),...Object.entries(data.metas).map(([k,v])=>input('meta_'+k,'Meta del periodo · '+k+(k==='negocios'?' (MXN)':''),'number',v,{min:1,max:100000000}))],'Guardar configuración');
  if(data.puedeAuditar)html+=`<section class="gestion-panel"><h2>Auditoría de operaciones</h2><p>Registro de solo anexado con cadena de integridad. No contiene contraseñas.</p>${button('Consultar y verificar auditoría','id="verAuditoria"')}<div id="resultadoAuditoria" class="mt-3"></div></section>`;return html;
 }
 function render(){document.getElementById('gestionContent').innerHTML=({finanzas:finance,cumplimiento:compliance,invitados:guests,notificaciones:notices,usuarios:users,reportes:reports}[module])();if(module==='invitados'){const rid=new URLSearchParams(location.search).get('reunion');if(rid)document.querySelector('#visita [name=reunionId]').value=rid;}}
 async function submit(event){
  const f=event.target;if(!(f instanceof HTMLFormElement))return;event.preventDefault();const formId=f.getAttribute('id');const out=Object.fromEntries(new FormData(f));const error=f.querySelector('[data-form-error]');error.textContent='';const b=event.submitter;b.disabled=true;
  try{
   let payload=out,method='POST';
   if(module==='finanzas'){payload.action=formId;if(formId==='concepto')payload.activo=out.activo==='1';if(formId==='pago'){f.dataset.key||=crypto.randomUUID();payload.clave=f.dataset.key;}}
   if(module==='cumplimiento'){
    payload.action={incidencia:'crear',resolver:'resolver',politica:'politica'}[formId];
    if(formId==='politica')payload={action:'politica',faltas:[0,1,2,3].map(i=>Number(out['faltas_'+i])),diasAdeudo:[0,1,2,3].map(i=>Number(out['diasAdeudo_'+i]))};
    if(formId==='resolver'&&out.estado==='Aplicada'){const i=data.incidencias.find(i=>Number(i.id)===Number(out.id));if(['Suspensión','Baja propuesta'].includes(i?.nivel)&&!confirm(`¿Ratificar ${i.nivel} para ${i.miembro}? Esta decisión cambia su acceso.`))return;}
   }
   if(module==='usuarios'){payload.activo=out.activo==='1';method=out.id?'PUT':'POST';}
   if(module==='notificaciones'){const prefs={};data.categorias.forEach(c=>{prefs[c]={interno:f.elements[c+'_interno'].checked,correo:f.elements[c+'_correo'].checked};});payload={action:'preferencias',preferencias:prefs};}
   if(module==='reportes'){
    if(formId==='periodo'){filters='?'+new URLSearchParams(out);await load();return;}
    payload={pesos:{},metas:{}};Object.keys(data.pesos).forEach(k=>payload.pesos[k]=Number(out['peso_'+k]));Object.keys(data.metas).forEach(k=>payload.metas[k]=Number(out['meta_'+k]));
   }
   await window.NetxStore.request(endpoint,method,payload);await window.NetxStore.refresh();await load();const ok=document.getElementById('gestionSuccess');ok.textContent='Cambios guardados.';ok.classList.remove('d-none');
  }catch(e){error.textContent=e.message;}finally{b.disabled=false;}
 }
 function populate(id,values){const f=document.getElementById(id);Object.entries(values).forEach(([k,v])=>{if(f.elements[k])f.elements[k].value=v??'';});if(f.elements.password)f.elements.password.required=false;f.closest('details').open=true;f.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth',block:'center'});}
 async function click(event){
  const b=event.target.closest('button');if(!b||b.type==='submit')return;
  try{
   if(b.dataset.concepto){const c=data.conceptos.find(c=>Number(c.id)===Number(b.dataset.concepto));populate('concepto',{...c,importe:(Number(c.importe_centavos)/100).toFixed(2),activo:Number(c.activo)?'1':'0'});return;}
   if(b.dataset.user){const u=data.usuarios.find(u=>Number(u.id)===Number(b.dataset.user));populate('usuario',{...u,activo:Number(u.activo)?'1':'0'});return;}
   let payload=null;
   if(b.dataset.anularPago||b.dataset.anularCargo){const motivo=prompt('Escribe el motivo de la anulación. El registro se conserva en el historial.');if(!motivo?.trim())return;payload={action:b.dataset.anularPago?'anularPago':'anularCargo',id:Number(b.dataset.anularPago||b.dataset.anularCargo),motivo};}
   if(b.id==='evaluarCumplimiento')payload={action:'evaluar'};
   if(b.dataset.visita)payload={id:Number(b.dataset.visita),estado:b.dataset.state};
   if(b.dataset.read!==undefined)payload={action:'leer',id:Number(b.dataset.read)};
   if(b.id==='crearRecordatorios')payload={action:'recordatorios'};
   if(b.id==='procesarCorreo')payload={action:'procesarCorreo'};
   if(b.id==='verAuditoria'){
    b.disabled=true;const audit=await window.NetxStore.request('audit.php');document.getElementById('resultadoAuditoria').innerHTML=`<p class="${audit.cadenaValida?'text-success':'text-danger'}">${audit.cadenaValida?'Cadena de integridad válida':'La verificación detectó una alteración'} · ${audit.total} operaciones</p>`+table('Últimas operaciones',['Fecha','Usuario ID','Acción','Entidad','Referencia'],audit.registros.map(r=>[esc(r.fecha),esc(r.usuario_id??'Sistema'),esc(r.accion),esc(r.entidad),esc(r.entidad_id)]));return;
   }
   if(!payload)return;b.disabled=true;await window.NetxStore.request(endpoint,'POST',payload);await window.NetxStore.refresh();await load();
  }catch(e){showError(e.message);}finally{b.disabled=false;}
 }
 document.addEventListener('DOMContentLoaded',()=>{document.getElementById('gestionRefresh').addEventListener('click',load);document.getElementById('gestionContent').addEventListener('submit',submit);document.getElementById('gestionContent').addEventListener('click',click);load();});
})();
