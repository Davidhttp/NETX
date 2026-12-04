(() => {
 'use strict';
 const user=window.NetxAuth?.user;if(!user)return;
 const external=['invitado','prospecto'].includes(user.rolClave),file=location.pathname.split('/').pop();
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 document.addEventListener('DOMContentLoaded',async()=>{
  if(!user.idMiembro&&file==='perfil.html'){
   ['perfilInputEmpresa','perfilInputTel'].forEach(id=>{const input=document.getElementById(id);if(input){input.required=false;input.closest('.col-md-6,.mb-3')?.classList.add('d-none');}});
   const giro=document.getElementById('perfilInputGiroBloqueado');giro?.closest('.col-md-6,.mb-3')?.classList.add('d-none');
  }
  if(file==='miembros.html'){
   const id=Number(new URLSearchParams(location.search).get('invitado'));if(id)try{
    const result=await window.NetxStore.request('guests.php');const visit=result.visitas.find(v=>v.id===id);if(!visit||visit.estado==='Convertido')return;
    document.querySelector('[data-bs-target="#modalAgregarMiembro"]').click();
    for(const [key,value] of Object.entries({inputNombre:visit.nombre,inputEmpresa:visit.empresa,inputEmail:visit.email,inputTelefono:visit.telefono,inputOriginador:visit.anfitrion_id,inputFechaIngreso:new Intl.DateTimeFormat('en-CA',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}))document.getElementById(key).value=value;
    const hidden=document.createElement('input');hidden.type='hidden';hidden.id='invitadoConversionId';hidden.value=id;document.getElementById('formMiembro').append(hidden);
    document.getElementById('modalAgregarMiembro').addEventListener('hidden.bs.modal',()=>{hidden.remove();history.replaceState(null,'',location.pathname);},{once:true});
   }catch(error){window.NetxAlert(error.message,'danger');}
  }
  if(file!=='index.html')return;
  const container=document.querySelector('.app-main .container-fluid');if(!container)return;
  try{
   if(external){
    const d=await window.NetxStore.request('guests.php');container.innerHTML=`<section class="card p-4"><span class="text-muted small">${esc(user.rol)}</span><h1 class="h3 mt-2">Bienvenido, ${esc(user.nombre)}</h1><p>Consulta tus invitaciones y sigue tu proceso de incorporación al capítulo.</p><p><strong>${d.visitas.length}</strong> visitas registradas · <strong>${d.visitas.filter(v=>v.estado==='Prospecto').length}</strong> en seguimiento</p><div class="d-flex flex-wrap gap-2"><a class="btn btn-primary" href="invitados.html">Mis visitas</a><a class="btn btn-outline-primary" href="notificaciones.html">Mis avisos</a><a class="btn btn-outline-primary" href="perfil.html">Mi cuenta</a></div></section>`;return;
   }
   const d=await window.NetxStore.request('reports.php');const section=document.createElement('section');section.className='card p-3 mb-4';section.id='panelPorRol';
   const personal=d.filas.find(r=>r.miembroId===user.idMiembro);const money=n=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(n/100);
   const focus=user.rolClave==='coordinador'?'Operación: reuniones, agenda, ponentes e invitados.':window.NetxAuth.tiene('administrador','presidente')?'Seguimiento del capítulo: resultados, crecimiento y cumplimiento.':'Mi actividad, metas y estado de cuenta.';
   section.innerHTML=`<h2 class="h5">${esc(user.rol)} · ${esc(d.alcance)}</h2><p class="small text-muted">${esc(focus)}</p><p class="mb-2">Saldo pendiente: <strong>${money(d.saldo_centavos)}</strong>${personal?` · Mi índice: <strong>${personal.indice} / 100</strong> · Mis referidos del periodo: <strong>${personal.referidos}</strong>`:''}<br><span id="crecimientoPorRol">Crecimiento de últimos 12 meses: <strong>${d.crecimiento.incorporaciones} / ${d.crecimiento.meta}</strong> (${d.crecimiento.porcentaje}%)</span></p><div class="d-flex flex-wrap gap-2"><a class="btn btn-outline-primary btn-sm" href="reportes.html">Ver indicadores y cálculo</a><a class="btn btn-outline-primary btn-sm" href="finanzas.html">Estado de cuenta</a><a class="btn btn-outline-primary btn-sm" href="invitados.html">Invitados</a><a class="btn btn-outline-primary btn-sm" href="cumplimiento.html">Cumplimiento</a></div>`;container.prepend(section);
  }catch(error){window.NetxAlert?.(error.message,'danger');}
 });
 // La página abierta mantiene avisos al día. Sin página abierta se usa PROCESAR-NOTIFICACIONES.cmd.
 async function refreshNotices(){if(document.hidden)return;try{await window.NetxStore.request('notifications.php','POST',{action:'recordatorios'});await window.NetxStore.refresh();}catch{}}
 setTimeout(refreshNotices,3000);setInterval(refreshNotices,60000);
})();
