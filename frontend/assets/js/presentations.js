(() => {
 'use strict';
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const manage=()=>window.NetxAuth.tiene('administrador','coordinador');
 const outcome=s=>s.estadoPonencia||'Pendiente';
 const admin=()=>window.NetxAuth.tiene('administrador');
 const canRecord=(m,s)=>manage()&&(m.estado!=='Finalizada'||admin())&&(outcome(s)!=='Realizada'||admin());
 const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const badge=s=>`<span class="badge ${outcome(s)==='Realizada'?'bg-success-subtle text-success':outcome(s)==='Cancelada'?'bg-danger-subtle text-danger':'bg-warning-subtle text-dark'}">${esc(outcome(s))}</span>`;
 let selected=null,resultSelection=null;
 function render() {
  const year=document.getElementById('presentationYear').value,member=document.getElementById('presentationMember').value,status=document.getElementById('presentationStatus').value,result=document.getElementById('presentationOutcome').value;
  const rows=[];
  for(const m of window.NetxStore.getMeetings()) {
   if(!m.fecha.startsWith(year)||status&&m.estado!==status) continue;
   for(const s of m.ponentesPrincipales||[]) if((!member||Number(member)===s.miembroId)&&(!result||outcome(s)===result)) rows.push({m,s});
  }
  document.getElementById('presentationRows').innerHTML=rows.map(({m,s})=>`<tr><td>${esc(m.fecha)}<br><a href="reuniones.html?id=${m.id}">Reunión #${m.id}</a></td><td>${esc(s.nombre)}</td><td>${esc(s.tema)}</td><td>${badge(s)}${s.fechaConfirmacion?`<br><small>${esc(s.fechaConfirmacion)} · ${esc(s.confirmadoPorNombre)}</small>`:''}${s.observacionesPonencia?`<br><small>${esc(s.observacionesPonencia)}</small>`:''}</td><td>${esc(m.estado)}</td><td>${s.duracionMinutos||window.NetxStore.getRules().duracionPresentacionMinutos} min</td><td>${canRecord(m,s)?`<button type="button" class="btn btn-sm btn-outline-primary" data-result="${m.id}" data-member="${s.miembroId}">Registrar resultado</button>`:''}${manage()&&m.estado!=='Finalizada'&&outcome(s)==='Pendiente'?`<button type="button" class="btn btn-sm btn-outline-primary" data-reschedule="${m.id}" data-member="${s.miembroId}">Reprogramar</button>`:''}</td></tr>`).join('')||'<tr><td colspan="7">Sin presentaciones para estos filtros.</td></tr>';
  document.getElementById('presentationCount').textContent=`${rows.length} presentaciones · ${rows.filter(x=>outcome(x.s)==='Realizada').length} realizadas · ${rows.filter(x=>outcome(x.s)==='Pendiente').length} pendientes · ${rows.filter(x=>outcome(x.s)==='Cancelada').length} canceladas`;
  const moves=window.NetxStore.getMeetings().flatMap(m=>m.reprogramaciones||[]).filter(x=>x.fecha.startsWith(year));
  const unique=[...new Map(moves.map(x=>[JSON.stringify(x),x])).values()];
  document.getElementById('presentationMoves').textContent=unique.map(x=>`${x.fecha}: intercambio de turnos entre reuniones #${x.origenId} y #${x.destinoId}`).join(' · ')||'Sin reprogramaciones registradas este año.';
 }
 function targets() {
  const meeting=window.NetxStore.getMeetingById(selected.meeting),sourceIds=(meeting.ponentesPrincipales||[]).map(s=>s.miembroId);
  const options=[];
  for(const m of window.NetxStore.getMeetings()) if(m.id!==meeting.id&&m.estado!=='Finalizada'&&!(m.ponentesPrincipales||[]).some(s=>s.miembroId===selected.member)) {
   for(const s of m.ponentesPrincipales||[]) if(!sourceIds.includes(s.miembroId)&&outcome(s)==='Pendiente') options.push(`<option value="${m.id}:${s.miembroId}">${esc(m.fecha)} · #${m.id} · intercambiar con ${esc(s.nombre)}</option>`);
  }
  document.getElementById('presentationTarget').innerHTML=options.join('');
  document.getElementById('presentationSave').disabled=!options.length;
  document.getElementById('presentationError').textContent=options.length?'':'No hay otro turno compatible. Programa otra reunión con ponentes distintos antes de intercambiar.';
 }
 document.addEventListener('DOMContentLoaded',()=>{
  const section=document.createElement('section');section.className='card p-3 p-md-4 mb-4';section.id='historialPresentaciones';
  section.innerHTML=`<h2 class="h5">Historial anual de presentaciones</h2><p class="text-muted small">Las reuniones finalizadas conservan el historial. Reprogramar intercambia dos turnos de reuniones abiertas y mantiene el tema del ponente.</p><div class="row g-3 mb-3"><div class="col-sm-3"><label class="form-label" for="presentationYear">Año</label><input id="presentationYear" type="number" min="2000" max="2100" class="form-control" value="${new Date().getFullYear()}"></div><div class="col-sm-5"><label class="form-label" for="presentationMember">Ponente</label><select id="presentationMember" class="form-select"><option value="">Todos</option>${window.NetxStore.getMembers().map(m=>`<option value="${m.id}">${esc(m.nombre)}</option>`).join('')}</select></div><div class="col-sm-4"><label class="form-label" for="presentationStatus">Estado</label><select id="presentationStatus" class="form-select"><option value="">Todos</option><option>Programada</option><option>En curso</option><option>Finalizada</option></select></div></div><p id="presentationCount" class="small"></p><div class="table-responsive"><table class="table align-middle"><caption>Presentaciones por fecha, ponente y reunión</caption><thead><tr><th>Fecha</th><th>Ponente</th><th>Tema</th><th>Estado</th><th>Duración</th><th>Acción</th></tr></thead><tbody id="presentationRows"></tbody></table></div><details><summary>Reprogramaciones registradas</summary><p id="presentationMoves" class="small mt-2"></p></details>`;
  document.getElementById('reunionesTabContent').after(section);
  section.querySelector('p').textContent='Cerrar la reunión no confirma sus ponencias. Registra cada resultado; solo las realizadas suman al desempeño. En reuniones finalizadas, únicamente administración puede confirmar o corregir con motivo.';
  section.querySelector('thead tr').innerHTML='<th>Fecha</th><th>Ponente</th><th>Tema</th><th>Resultado de ponencia</th><th>Estado de reunión</th><th>Duración</th><th>Acción</th>';
  document.getElementById('presentationStatus').closest('.row').insertAdjacentHTML('beforeend','<div class="col-sm-4"><label class="form-label" for="presentationOutcome">Resultado de ponencia</label><select id="presentationOutcome" class="form-select"><option value="">Todos</option><option>Pendiente</option><option>Realizada</option><option>Cancelada</option></select></div>');
  const modal=document.createElement('div');modal.className='modal fade';modal.id='modalReprogramar';modal.tabIndex=-1;modal.setAttribute('aria-labelledby','rescheduleTitle');modal.innerHTML=`<div class="modal-dialog"><div class="modal-content"><div class="modal-header"><h2 class="modal-title h5" id="rescheduleTitle">Reprogramar presentación</h2><button class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button></div><form id="presentationForm"><div class="modal-body"><label for="presentationTarget" class="form-label">Reunión y turno de destino</label><select class="form-select" id="presentationTarget" required></select><p class="small mt-3">Se intercambian ambos ponentes con sus temas. No cambia la fecha del resto de la reunión.</p><p id="presentationError" class="text-danger" role="alert"></p></div><div class="modal-footer"><button class="btn btn-primary" type="submit" id="presentationSave">Confirmar intercambio</button></div></form></div></div>`;document.body.append(modal);
  document.getElementById('presentationYear').addEventListener('input',render);
  ['presentationMember','presentationStatus','presentationOutcome'].forEach(id=>document.getElementById(id).addEventListener('change',render));
  section.addEventListener('click',event=>{const button=event.target.closest('[data-reschedule]');if(!button)return;selected={meeting:Number(button.dataset.reschedule),member:Number(button.dataset.member)};targets();bootstrap.Modal.getOrCreateInstance(modal).show();});
  document.getElementById('presentationForm').addEventListener('submit',async event=>{
   event.preventDefault();const button=document.getElementById('presentationSave');button.disabled=true;
   try {const [destinoId,reemplazoId]=document.getElementById('presentationTarget').value.split(':').map(Number);await window.NetxStore.request('presentations.php','POST',{id:selected.meeting,miembroId:selected.member,destinoId,reemplazoId});await window.NetxStore.refresh();window.dispatchEvent(new Event('netx:presentations-saved'));render();bootstrap.Modal.getInstance(modal).hide();window.NetxAlert('Presentación reprogramada en MySQL.');}
   catch(error){document.getElementById('presentationError').textContent=error.message;}finally{button.disabled=false;}
  });
  const resultModal=document.createElement('div');resultModal.className='modal fade';resultModal.id='modalResultadoPonencia';resultModal.tabIndex=-1;resultModal.setAttribute('aria-labelledby','resultadoPonenciaTitle');
  resultModal.innerHTML='<div class="modal-dialog"><div class="modal-content"><div class="modal-header"><h2 class="h5 modal-title" id="resultadoPonenciaTitle">Registrar resultado de ponencia</h2><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button></div><form id="formResultadoPonencia"><div class="modal-body"><p id="resultadoPonenciaDetalle" class="small"></p><label class="form-label" for="resultadoPonenciaEstado">Resultado</label><select id="resultadoPonenciaEstado" class="form-select mb-3" required></select><label class="form-label" for="resultadoPonenciaMotivo">Observación o motivo</label><textarea id="resultadoPonenciaMotivo" class="form-control" maxlength="1000" rows="3"></textarea><p class="form-text">Cancelar, corregir o confirmar una reunión cerrada requiere motivo. No se modifica la asistencia del socio.</p><p id="resultadoPonenciaError" class="text-danger" role="alert"></p></div><div class="modal-footer"><button id="guardarResultadoPonencia" type="submit" class="btn btn-primary">Guardar resultado</button></div></form></div></div>';
  document.body.append(resultModal);
  const requireReason=()=>{const status=document.getElementById('resultadoPonenciaEstado').value;document.getElementById('resultadoPonenciaMotivo').required=status!=='Realizada'||resultSelection.before!=='Pendiente'||resultSelection.meeting.estado==='Finalizada';};
  document.getElementById('resultadoPonenciaEstado').addEventListener('change',requireReason);
  document.querySelector('main').addEventListener('click',event=>{
   const button=event.target.closest('[data-result]');if(!button)return;
   const meeting=window.NetxStore.getMeetingById(Number(button.dataset.result)),speaker=meeting?.ponentesPrincipales?.find(s=>s.miembroId===Number(button.dataset.member));if(!speaker||!canRecord(meeting,speaker))return;
   resultSelection={meeting,speaker,before:outcome(speaker)};
   document.getElementById('resultadoPonenciaDetalle').textContent=`${speaker.nombre} · ${speaker.tema} · reunión #${meeting.id} · ${meeting.fecha}. Actual: ${outcome(speaker)}.`;
   const options=['Realizada','Cancelada','Pendiente'].filter(s=>s!==outcome(speaker)&&(s!=='Realizada'||meeting.estado!=='Programada'&&meeting.fecha<=today()));
   document.getElementById('resultadoPonenciaEstado').replaceChildren(...options.map(s=>new Option(s,s)));document.getElementById('resultadoPonenciaMotivo').value='';document.getElementById('resultadoPonenciaError').textContent='';requireReason();
   const save=document.getElementById('guardarResultadoPonencia');save.disabled=true;resultModal.addEventListener('shown.bs.modal',()=>{save.disabled=false;},{once:true});bootstrap.Modal.getOrCreateInstance(resultModal).show();
  });
  document.getElementById('formResultadoPonencia').addEventListener('submit',async event=>{
   event.preventDefault();const save=document.getElementById('guardarResultadoPonencia');save.disabled=true;
   try{await window.NetxStore.request('presentations.php','POST',{action:'estado',id:resultSelection.meeting.id,miembroId:resultSelection.speaker.miembroId,estado:document.getElementById('resultadoPonenciaEstado').value,estadoAnterior:resultSelection.before,motivo:document.getElementById('resultadoPonenciaMotivo').value});await window.NetxStore.refresh();window.dispatchEvent(new Event('netx:presentations-saved'));render();bootstrap.Modal.getInstance(resultModal).hide();window.NetxAlert('Resultado de ponencia guardado.');}
   catch(error){document.getElementById('resultadoPonenciaError').textContent=error.message;}finally{save.disabled=false;}
  });
  window.addEventListener('netx:meeting-rendered',render);render();
 });
})();
