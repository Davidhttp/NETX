/**
 * NETX · historial-reuniones.js
 * Historial de reuniones pasadas (fecha anterior a hoy, o de hoy ya finalizada): asistencia,
 * pitch, presentaciones, capacitación e invitados de cada sesión.
 * Solo lectura: usa los datos que NetxStore ya cargó de state.php (MySQL).
 * La directiva ve los totales del capítulo; un miembro ve su propio resultado,
 * porque state.php solo le entrega sus asistencias.
 */
(() => {
 'use strict';
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const directiva=()=>window.NetxAuth.tiene('administrador','presidente','coordinador');
 const mmss=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
 const PAGINA=10;
 let visibles=PAGINA;

 // Una reunión con fecha futura nunca es historial, aunque alguien la haya marcado Finalizada.
 const esPasada=m=>{const hoy=today();return m.fecha<hoy||(m.fecha===hoy&&m.estado==='Finalizada');};
 const sinCerrar=m=>m.estado!=='Finalizada'; // fecha pasada pero nadie la finalizó

 /** Conteos de asistencia confirmada de una reunión (solo tiene sentido para la directiva). */
 function resumenAsistencia(registros) {
  const conf=registros.filter(a=>a.estado==='Confirmada');
  const r={presentes:conf.filter(a=>a.tipo==='Presente').length,suplentes:conf.filter(a=>a.tipo==='Suplente').length,
   inasistencias:conf.filter(a=>a.tipo==='Inasistencia').length,pendientes:registros.filter(a=>a.estado==='Pendiente').length,
   pitches:registros.filter(a=>a.pitchRealizado).length};
  const base=r.presentes+r.suplentes+r.inasistencias;
  r.porcentaje=base?Math.round((r.presentes+r.suplentes)*100/base):null;
  return r;
 }

 function miResultado(registro) {
  if(!registro) return '<span class="badge bg-light text-muted border">Sin registro</span>';
  if(registro.estado==='Pendiente') return '<span class="badge bg-warning-subtle text-dark">Pendiente de revisión</span>';
  if(registro.estado==='Rechazada') return '<span class="badge badge-inasistencia">Solicitud rechazada</span>';
  const clase={Presente:'badge-presente',Suplente:'badge-suplente',Inasistencia:'badge-inasistencia'}[registro.tipo];
  const texto={Presente:'Asistí',Suplente:'Asistió mi suplente',Inasistencia:'Inasistencia'}[registro.tipo];
  const pitch=registro.pitchRealizado?`<br><small>Pitch: ${mmss(registro.pitchTiempoSeg)}</small>`:'';
  const puntualidad=registro.puntualidad==='Retardo'?'<br><small class="text-warning-emphasis">Retardo</small>':'';
  return `<span class="badge ${clase}">${texto}</span>${puntualidad}${pitch}`;
 }

 function filtrar() {
  const desde=document.getElementById('historialDesde').value,hasta=document.getElementById('historialHasta').value;
  const estado=document.getElementById('historialEstado').value,texto=document.getElementById('historialBuscar').value.trim().toLowerCase();
  return window.NetxStore.getMeetings().filter(m=>{
   if(!esPasada(m)||(desde&&m.fecha<desde)||(hasta&&m.fecha>hasta)) return false;
   if(estado==='Finalizada'&&sinCerrar(m)||estado==='SinCerrar'&&!sinCerrar(m)) return false;
   if(!texto) return true;
   const campos=[m.sede,m.capacitacion?.tema,m.capacitacion?.instructor,...(m.ponentesPrincipales||[]).flatMap(s=>[s.nombre,s.tema])];
   return campos.some(c=>String(c||'').toLowerCase().includes(texto));
  }); // getMeetings() ya viene ordenado de la más reciente a la más antigua
 }

 function render() {
  const lista=filtrar(),store=window.NetxStore,dir=directiva(),yo=store.getCurrentUser()?.idMiembro;
  document.getElementById('historialColAsistencia').textContent=dir?'Asistencia del capítulo':'Mi asistencia';

  const filas=lista.slice(0,visibles).map(m=>{
   const registros=store.getAttendance(m.id),ponencias=m.ponentesPrincipales||[];
   let asistencia;
   if(dir) {
    const r=resumenAsistencia(registros);
    asistencia=`<div class="fw-semibold">${r.porcentaje===null?'—':r.porcentaje+'%'}</div><small class="text-muted">${r.presentes} presentes · ${r.suplentes} suplentes · ${r.inasistencias} inasistencias${r.pendientes?` · <span class="text-warning-emphasis">${r.pendientes} pendientes</span>`:''}</small><br><small class="text-muted">${r.pitches} pitches registrados</small>`;
   } else asistencia=miResultado(registros.find(a=>a.miembroId===yo));
   const pon=ponencias.map(s=>{
    const est=s.estadoPonencia||'Pendiente',cls=est==='Realizada'?'text-success':est==='Cancelada'?'text-danger':'text-muted';
    return `<li>${esc(s.nombre)} <small class="${cls}">(${esc(est)})</small><br><small class="text-muted">${esc(s.tema)}</small></li>`;
   }).join('');
   const cap=m.capacitacion?.tema?`${esc(m.capacitacion.tema)}<br><small class="text-muted">${esc(m.capacitacion.instructor||'Sin instructor')} · ${m.capacitacion.duracionMinutos||10} min</small>${/^https?:\/\//i.test(m.capacitacion.material||'')?`<br><a class="small" href="${esc(m.capacitacion.material)}" target="_blank" rel="noopener noreferrer">Material</a>`:''}`:'<span class="text-muted">Sin capacitación</span>';
   const invitados=(m.invitadosRegistrados||[]).length;
   const estado=sinCerrar(m)?`<span class="badge bg-warning-subtle text-dark" title="La fecha ya pasó, pero la reunión no se ha finalizado">${esc(m.estado)} · sin cerrar</span>`:'<span class="badge bg-secondary-subtle text-secondary-emphasis">Finalizada</span>';
   return `<tr>
    <td class="text-nowrap"><strong>${esc(m.fecha)}</strong><br><small class="text-muted">#${m.id} · ${esc(m.horaInicio)}–${esc(m.horaFin)}</small></td>
    <td>${esc(m.sede)}<br>${estado}</td>
    <td>${asistencia}</td>
    <td>${pon?`<ul class="list-unstyled mb-0 small">${pon}</ul>`:'<span class="text-muted">Sin presentaciones</span>'}</td>
    <td class="small">${cap}</td>
    <td class="text-center">${invitados}</td>
    <td class="text-end"><button type="button" class="btn btn-sm btn-outline-primary text-nowrap" data-ver-reunion="${m.id}">Ver detalle</button></td>
   </tr>`;
  }).join('');
  document.getElementById('historialFilas').innerHTML=filas||'<tr><td colspan="7" class="text-muted">No hay reuniones pasadas con estos filtros.</td></tr>';

  // Resumen de lo filtrado
  let resumen=`${lista.length} ${lista.length===1?'reunión':'reuniones'}`;
  const realizadas=lista.reduce((n,m)=>n+(m.ponentesPrincipales||[]).filter(s=>s.estadoPonencia==='Realizada').length,0);
  if(dir&&lista.length) {
   const totales=lista.map(m=>resumenAsistencia(store.getAttendance(m.id)));
   const con=totales.filter(t=>t.porcentaje!==null);
   resumen+=` · asistencia promedio ${con.length?Math.round(con.reduce((n,t)=>n+t.porcentaje,0)/con.length)+'%':'—'} · ${totales.reduce((n,t)=>n+t.pitches,0)} pitches · ${realizadas} presentaciones realizadas`;
   const abiertas=lista.filter(sinCerrar).length;if(abiertas) resumen+=` · ${abiertas} sin cerrar`;
  } else if(lista.length) {
   const mias=lista.map(m=>store.getAttendance(m.id).find(a=>a.miembroId===yo)).filter(a=>a&&a.estado==='Confirmada');
   resumen+=` · asististe a ${mias.filter(a=>a.tipo!=='Inasistencia').length} · ${mias.filter(a=>a.tipo==='Inasistencia').length} inasistencias · ${mias.filter(a=>a.pitchRealizado).length} pitches`;
  }
  document.getElementById('historialResumen').textContent=resumen;
  const mas=document.getElementById('historialMas');
  mas.classList.toggle('d-none',lista.length<=visibles);
  mas.textContent=`Mostrar más (${lista.length-visibles} restantes)`;
 }

 document.addEventListener('DOMContentLoaded',()=>{
  if(!window.NetxStore||!window.NetxAuth) return;
  const section=document.createElement('section');
  section.className='card p-3 p-md-4 mb-4';section.id='historialReuniones';section.setAttribute('aria-labelledby','historialTitulo');
  section.innerHTML=`
   <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-2">
    <div><h2 class="h5 mb-0" id="historialTitulo"><i class="bi bi-clock-history me-1"></i> Historial de reuniones</h2>
    <p class="text-muted small mb-0">Reuniones de hoy ya finalizadas y todas las de fechas anteriores: asistencia, pitch, presentaciones, capacitación e invitados.</p></div>
   </div>
   <div class="row g-3 mb-3">
    <div class="col-6 col-md-3"><label class="form-label small" for="historialDesde">Desde</label><input id="historialDesde" type="date" class="form-control"></div>
    <div class="col-6 col-md-3"><label class="form-label small" for="historialHasta">Hasta</label><input id="historialHasta" type="date" class="form-control"></div>
    <div class="col-12 col-md-3"><label class="form-label small" for="historialEstado">Estado</label><select id="historialEstado" class="form-select"><option value="">Todas</option><option value="Finalizada">Finalizadas</option><option value="SinCerrar">Sin cerrar</option></select></div>
    <div class="col-12 col-md-3"><label class="form-label small" for="historialBuscar">Buscar</label><input id="historialBuscar" type="search" class="form-control" placeholder="Sede, tema, ponente..." maxlength="100"></div>
   </div>
   <p id="historialResumen" class="small fw-semibold" aria-live="polite"></p>
   <div class="table-responsive">
    <table class="table align-middle" style="min-width:860px">
     <caption class="visually-hidden">Reuniones pasadas, de la más reciente a la más antigua</caption>
     <thead><tr class="small text-muted text-uppercase"><th>Fecha</th><th>Sede y estado</th><th id="historialColAsistencia">Asistencia</th><th>Presentaciones</th><th>Capacitación</th><th class="text-center">Invitados</th><th></th></tr></thead>
     <tbody id="historialFilas"></tbody>
    </table>
   </div>
   <div class="text-center"><button type="button" id="historialMas" class="btn btn-sm btn-outline-secondary d-none"></button></div>`;
  // Queda justo después de las pestañas de la reunión, antes del historial de presentaciones.
  document.getElementById('reunionesTabContent').after(section);

  const reiniciar=()=>{visibles=PAGINA;render();};
  ['historialDesde','historialHasta','historialEstado'].forEach(id=>document.getElementById(id).addEventListener('change',reiniciar));
  document.getElementById('historialBuscar').addEventListener('input',reiniciar);
  document.getElementById('historialMas').addEventListener('click',()=>{visibles+=PAGINA;render();});

  // "Ver detalle" carga la reunión en el selector superior: sus pestañas muestran todo el detalle.
  section.addEventListener('click',event=>{
   const boton=event.target.closest('[data-ver-reunion]');if(!boton) return;
   const selector=document.getElementById('selectorReunion');
   selector.value=boton.dataset.verReunion;
   selector.dispatchEvent(new Event('change'));
   document.querySelector('.page-head')?.scrollIntoView({behavior:'smooth',block:'start'});
  });

  window.addEventListener('netx:meeting-rendered',render);
  window.addEventListener('netx:meetings-updated',render);
  window.addEventListener('netx:attendance-updated',render);
  render();
 });
})();
