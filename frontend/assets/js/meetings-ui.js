(() => {
 'use strict';
 const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const canManage=()=>window.NetxAuth.tiene('administrador','coordinador');
 let editing=null,automatic=false;
 function renderMeeting() {
  const store=window.NetxStore,meeting=store.getMeetingById(reunionActualId),role=canManage();
  const selector=document.getElementById('selectorReunion');
  selector.innerHTML=store.getMeetings().map(m=>`<option value="${m.id}">#${m.id} · ${escape(m.fecha)} · ${escape(m.estado)} · ${escape(m.sede)}</option>`).join('');
  selector.value=String(reunionActualId);
  if(meeting) history.replaceState(null,'',location.pathname+'?id='+meeting.id);
  document.getElementById('sinReuniones').classList.toggle('d-none',Boolean(meeting));
  document.getElementById('reunionMeta').textContent=meeting?`Reunión #${meeting.id} · ${meeting.fecha} · ${meeting.horaInicio}–${meeting.horaFin} · ${meeting.estado}`:'Sin reunión seleccionada';
  document.getElementById('reunionSede').textContent=meeting?.sede||'Programa tu primera reunión';
  document.getElementById('reunionCapacitacion').textContent=meeting?.capacitacion?.tema?`Capacitación: ${meeting.capacitacion.tema} · ${meeting.capacitacion.instructor} · ${meeting.capacitacion.duracionMinutos||10} min`:'Sin capacitación registrada';
  const attendance=store.getAttendance(reunionActualId);
  document.getElementById('reunionConteos').textContent=`${attendance.filter(a=>a.estado==='Confirmada'&&['Presente','Suplente'].includes(a.tipo)).length} asistencias confirmadas · ${attendance.filter(a=>a.estado==='Confirmada'&&a.tipo==='Inasistencia').length} inasistencias registradas · ${meeting?.invitados?.length||0} invitados`;
  document.getElementById('btnEditarReunion').disabled=!meeting||meeting.estado==='Finalizada';
  for(const button of document.querySelectorAll('[data-bs-target="#modalAgregarInvitado"]')) {button.classList.toggle('d-none',!role);button.disabled=!meeting||meeting.estado==='Finalizada';}
  for(const id of ['btnMarcarAsistenciaMovil','btnCompletarPitch','btnIniciarPitch']) document.getElementById(id).disabled=!meeting||meeting.estado==='Finalizada'||(id!=='btnMarcarAsistenciaMovil'&&!role);
  document.querySelector('[data-bs-target="#modalRegistrarSuplente"]').disabled=!meeting||meeting.estado==='Finalizada';
  const own=attendance.find(a=>a.miembroId===store.getCurrentUser().idMiembro);
  document.getElementById('txtEstadoMovil').textContent=own?resultadoAsistencia(own).texto:'Todavía no registras asistencia en esta reunión.';
  const ownHistory=store.getMeetings().map(m=>({meeting:m,record:store.getAttendance(m.id).find(a=>a.miembroId===store.getCurrentUser().idMiembro)})).filter(x=>x.record);
  document.getElementById('listaHistorialMovil').innerHTML=ownHistory.map(x=>`<div class="list-group-item">${escape(x.meeting.fecha)} · ${resultadoAsistencia(x.record).texto}${x.record.tipo==='Suplente'&&x.record.suplente?` · ${escape(x.record.suplente)}`:''}</div>`).join('')||'<p class="text-muted">Sin registros.</p>';
  document.getElementById('listaPonencias').innerHTML=(meeting?.ponentesPrincipales||[]).map((s,i)=>`<div class="col-12 col-lg-6"><article class="card p-3 h-100"><span class="text-muted small">Presentación ${i+1} · ${s.duracionMinutos||store.getRules().duracionPresentacionMinutos} minutos</span><h3 class="h5 mt-2">${escape(s.nombre)}</h3><p>${escape(s.tema)}</p><p class="small fw-semibold">${escape(s.estadoPonencia||'Pendiente')}</p>${role&&(meeting.estado!=='Finalizada'||window.NetxAuth.tiene('administrador'))&&(s.estadoPonencia!=='Realizada'||window.NetxAuth.tiene('administrador'))?`<button type="button" class="btn btn-sm btn-outline-primary" data-result="${meeting.id}" data-member="${s.miembroId}">Registrar resultado</button>`:''}</article></div>`).join('')||'<p class="text-muted">Sin presentaciones programadas. La directiva puede asignarlas al editar la reunión.</p>';
  if(!meeting) {document.getElementById('listaOrdenDelDia').innerHTML='';document.getElementById('listaInvitados').innerHTML='';}
  cargarAsistenciaAdmin();cargarAgendaEInvitados();cargarSociosPitch();
  window.dispatchEvent(new Event('netx:meeting-rendered'));
 }
 function field(id,label,type='text',required=true) {return `<div class="mb-3"><label class="form-label" for="${id}">${label}</label><input class="form-control" id="${id}" type="${type}" ${required?'required':''} maxlength="200"></div>`;}
 async function openEditor(meeting) {
  editing=meeting;
  automatic=false;
  const form=document.getElementById('formReunion');form.reset();
  document.getElementById('meetingError').textContent='';
  const defaults=window.NetxStore.getRules();
  const values={meetingDate:meeting?.fecha||'',meetingStart:meeting?.horaInicio||'08:00',meetingEnd:meeting?.horaFin||'09:30',meetingVenue:meeting?.sede||defaults.sedeHabitual,meetingState:meeting?.estado||'Programada',meetingAgenda:(meeting?.ordenDelDia||[]).join('\n'),meetingTraining:meeting?.capacitacion?.tema||'',meetingInstructor:meeting?.capacitacion?.instructor||''};
  Object.assign(values,{meetingCapacity:meeting?.capacidad||defaults.capacidadLugar||40,meetingTrainingMinutes:meeting?.capacitacion?.duracionMinutos||10,meetingTrainingMaterial:meeting?.capacitacion?.material||'',meetingAgendaTimes:(meeting?.duracionesAgenda||[]).join(',')});
  Object.entries(values).forEach(([id,value])=>document.getElementById(id).value=value);
  ['meetingDate','meetingStart'].forEach(id=>document.getElementById(id).disabled=Boolean(meeting?.ponentesPrincipales?.some(s=>s.estadoPonencia==='Realizada')));
  const members=window.NetxStore.getMembers().filter(m=>m.estatus==='Activo');
  const slots=meeting?.presentacionesObjetivo||(meeting?.ponentesPrincipales?.length||defaults.presentacionesPorReunion);
  document.getElementById('meetingSpeakers').innerHTML=Array.from({length:slots},(_,i)=>`<div class="row mb-3"><div class="col-sm-6"><label for="speaker${i}" class="form-label">Ponente ${i+1}</label><select id="speaker${i}" class="form-select"><option value="">Completar por rotación</option>${members.map(m=>`<option value="${m.id}">${escape(m.nombre)}</option>`).join('')}</select></div><div class="col-sm-6"><label for="topic${i}" class="form-label">Tema</label><input id="topic${i}" class="form-control" maxlength="200"></div></div>`).join('');
  (meeting?.ponentesPrincipales||[]).forEach((s,i)=>{if(document.getElementById('speaker'+i)){const picker=document.getElementById('speaker'+i);if(!members.some(m=>m.id===s.miembroId))picker.add(new Option(s.nombre,String(s.miembroId)));picker.value=s.miembroId;document.getElementById('topic'+i).value=s.tema;picker.disabled=(s.estadoPonencia||'Pendiente')!=='Pendiente';document.getElementById('topic'+i).disabled=picker.disabled;}});
  document.getElementById('btnRotacion').disabled=Boolean(meeting?.ponentesPrincipales?.some(s=>(s.estadoPonencia||'Pendiente')!=='Pendiente'));
  const modal=document.getElementById('modalReunion'),submit=form.querySelector('button[type=submit]');submit.disabled=true;
  modal.addEventListener('shown.bs.modal',()=>{submit.disabled=false;},{once:true});
  bootstrap.Modal.getOrCreateInstance(modal).show();
  if(!meeting) await applyRotation();
 }
 async function applyRotation() {
  try {
   const data=await window.NetxStore.request('meetings.php?action=rotation&exclude='+(editing?.id||0));
   data.ponentes.forEach((s,i)=>{document.getElementById('speaker'+i).value=s.miembroId;document.getElementById('topic'+i).value=s.tema;});
   automatic=true;
   document.getElementById('meetingError').textContent='';
  } catch(error) {document.getElementById('meetingError').textContent=error.message;}
 }
 document.addEventListener('DOMContentLoaded',()=>{
  const wrapper=document.createElement('div');wrapper.innerHTML=`<div class="modal fade" id="modalReunion" tabindex="-1" aria-labelledby="meetingTitle" aria-hidden="true"><div class="modal-dialog modal-lg modal-dialog-scrollable"><div class="modal-content"><div class="modal-header"><h2 id="meetingTitle" class="h5 modal-title">Programar o editar reunión</h2><button class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button></div><form id="formReunion"><div class="modal-body">${field('meetingDate','Fecha','date')}${field('meetingStart','Hora de inicio','time')}${field('meetingEnd','Hora de fin','time')}${field('meetingVenue','Sede')}<label class="form-label" for="meetingState">Estado</label><select id="meetingState" class="form-select mb-3"><option>Programada</option><option>En curso</option><option>Finalizada</option></select><label for="meetingAgenda" class="form-label">Orden del día (una actividad por línea)</label><textarea id="meetingAgenda" class="form-control mb-3" rows="4" maxlength="9000"></textarea>${field('meetingTraining','Tema de capacitación','text',false)}${field('meetingInstructor','Instructor','text',false)}<h3 class="h6">Presentaciones centrales</h3><div id="meetingSpeakers"></div><p id="meetingError" class="text-danger" role="alert"></p></div><div class="modal-footer"><button class="btn btn-primary" type="submit">Guardar reunión</button></div></form></div></div></div>`;document.body.append(wrapper);
  document.getElementById('meetingVenue').closest('.mb-3').insertAdjacentHTML('afterend',field('meetingCapacity','Capacidad total de la sede','number'));
  document.getElementById('meetingAgenda').insertAdjacentHTML('afterend',field('meetingAgendaTimes','Minutos por actividad (separados por coma; opcional)','text',false));
  document.getElementById('meetingInstructor').closest('.mb-3').insertAdjacentHTML('afterend',field('meetingTrainingMinutes','Duración de capacitación (minutos)','number')+field('meetingTrainingMaterial','Material de capacitación (enlace opcional)','url',false));
  document.getElementById('meetingCapacity').min=1;document.getElementById('meetingCapacity').max=10000;document.getElementById('meetingTrainingMinutes').min=1;document.getElementById('meetingTrainingMinutes').max=240;
  document.getElementById('meetingSpeakers').insertAdjacentHTML('afterend','<p class="small text-muted">Finalizar la reunión no confirma sus ponencias. Registra cada resultado en el historial. Las realizadas no se eliminan al editar la agenda.</p>');
  const guestButton=document.querySelector('[data-bs-target="#modalAgregarInvitado"]');guestButton.removeAttribute('data-bs-target');guestButton.removeAttribute('data-bs-toggle');guestButton.addEventListener('click',()=>{location.href='invitados.html?reunion='+reunionActualId;});
  const notes=document.createElement('details');notes.className='mb-3';notes.innerHTML=`<summary class="small">Causa y observaciones de asistencia (opcional)</summary><label class="form-label small" for="asistenciaCausa">Causa</label><input id="asistenciaCausa" class="form-control mb-2" maxlength="500"><label class="form-label small" for="asistenciaNotas">Observaciones</label><textarea id="asistenciaNotas" class="form-control" maxlength="1000"></textarea>`;document.getElementById('btnMarcarAsistenciaMovil').before(notes);
  document.getElementById('btnNuevaReunion').addEventListener('click',()=>openEditor(null));
  const rotation=document.createElement('button');rotation.type='button';rotation.id='btnRotacion';rotation.className='btn btn-outline-primary mb-3';rotation.textContent='Asignar por rotación';rotation.addEventListener('click',applyRotation);document.getElementById('meetingSpeakers').before(rotation);
  document.getElementById('meetingSpeakers').addEventListener('change',()=>{automatic=false;});
  document.getElementById('btnEditarReunion').addEventListener('click',()=>openEditor(window.NetxStore.getMeetingById(reunionActualId)));
  document.getElementById('selectorReunion').addEventListener('change',event=>{
   clearInterval(pitchInterval);pitchEnEjecucion=false;document.getElementById('btnReiniciarPitch').click();
   reunionActualId=Number(event.target.value);renderMeeting();
  });
  document.getElementById('formReunion').addEventListener('submit',async event=>{
   event.preventDefault();const submit=event.submitter;submit.disabled=true;
   try {
    const value=id=>document.getElementById(id).value;
    const speakers=Array.from({length:document.querySelectorAll('#meetingSpeakers select').length},(_,i)=>({miembroId:Number(value('speaker'+i)),tema:value('topic'+i)||'Presentación de empresa'})).filter(s=>s.miembroId);
    const result=await window.NetxStore.saveMeeting({id:editing?.id,rotacionAutomatica:automatic,capacidad:Number(value('meetingCapacity')),fecha:value('meetingDate'),horaInicio:value('meetingStart'),horaFin:value('meetingEnd'),sede:value('meetingVenue'),estado:value('meetingState'),ordenDelDia:value('meetingAgenda').split('\n').map(s=>s.trim()).filter(Boolean),duracionesAgenda:value('meetingAgendaTimes')?value('meetingAgendaTimes').split(',').map(s=>Number(s.trim())):[],capacitacion:{tema:value('meetingTraining'),instructor:value('meetingInstructor'),duracionMinutos:Number(value('meetingTrainingMinutes')),material:value('meetingTrainingMaterial')},ponentesPrincipales:speakers});
    reunionActualId=result.id;renderMeeting();bootstrap.Modal.getInstance(document.getElementById('modalReunion')).hide();window.NetxAlert('Reunión guardada en MySQL.');
   } catch(error) {document.getElementById('meetingError').textContent=error.message;} finally {submit.disabled=false;}
  });
  renderMeeting();
  window.addEventListener('netx:presentations-saved',renderMeeting);
  window.addEventListener('netx:attendance-updated',renderMeeting);
  // La directiva ve nuevas solicitudes sin tener que recargar la página.
  setInterval(()=>{if(!document.hidden&&!document.querySelector('.modal.show')&&!pitchEnEjecucion) window.NetxStore.refresh().then(renderMeeting).catch(()=>{});},15000);
 });
})();
