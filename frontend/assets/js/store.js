(() => {
  'use strict';
  let state = { miembros: [], categorias: [], reuniones: [], asistencias: [], referidos: [], reglas: {}, notificaciones: [], distribucionAsistencia: {} };
  let user = window.NetxAuth?.user || null;
  const events = () => ['members','rules','meetings','attendance','referrals','notifications'].forEach(k => window.dispatchEvent(new CustomEvent(`netx:${k}-updated`)));
  async function request(file, method='GET', body) {
    const response = await fetch('../backend/api/'+file, { method, credentials:'same-origin', headers: body ? {'Content-Type':'application/json'} : {}, ...(body ? {body:JSON.stringify(body)} : {}) });
    let data; try { data=await response.json(); } catch { throw new Error('El servidor no devolvió una respuesta válida.'); }
    if(!response.ok || !data.success) throw new Error(data.message || 'No se pudo completar la operación.');
    return data;
  }
  async function refresh() { state=await request('state.php');events();return state; }
  // Lectura inicial compatible con los componentes heredados. Ninguna escritura usa localStorage.
  if(user) {
    try {
      const xhr=new XMLHttpRequest();xhr.open('GET','../backend/api/state.php',false);xhr.send();
      const data=JSON.parse(xhr.responseText);
      if(xhr.status!==200 || !data.success) throw new Error(data.message || 'No se pudo cargar MySQL.');
      state=data;
    } catch(error) {
      window.NetxLoadError=error.message;
      document.addEventListener('DOMContentLoaded',()=>{
        const message=document.createElement('div');message.className='alert alert-danger';message.role='alert';
        message.textContent='No fue posible cargar los datos: '+error.message+' Recarga cuando el servidor esté disponible.';
        document.querySelector('main')?.prepend(message);
        document.querySelectorAll('main button, main input, main select').forEach(e=>e.disabled=true);
      });
    }
  }
  const currentMemberId = () => user?.idMiembro;
  async function write(file, method, body) { const result=await request(file,method,body);await refresh();return result; }
  window.NetxStore={
    refresh, request,
    getCurrentUser:()=>user,
    setCurrentUser(value) { user=value;window.dispatchEvent(new CustomEvent('netx:user-changed')); },
    async logout() { await request('logout.php','POST');localStorage.removeItem('netx_session_user');location.href='login.html'; },
    getCategories:()=>state.categorias,
    getMembers:()=>state.miembros,
    getMemberById:id=>state.miembros.find(m=>m.id===Number(id))||null,
    validarExclusividadGiro(giro,ignore=null) { const m=state.miembros.find(m=>m.id!==Number(ignore)&&m.estatus==='Activo'&&m.giro===giro);return m?{disponible:false,ocupadoPor:m.nombre,empresa:m.empresa}:{disponible:true}; },
    saveMember:data=>write('member-save.php',data.id?'PUT':'POST',data),
    async saveProfile(data) {
      await write(user?.idMiembro?'member-save.php?profile=1':'users.php','PUT',user?.idMiembro?data:{...data,action:'perfil'});
      user=(await request('me.php')).user; window.NetxAuth.user=user;
      window.dispatchEvent(new CustomEvent('netx:user-changed'));return user;
    },
    cambiarEstatusMiembro(id,estatus) { return this.saveMember({...this.getMemberById(id),estatus}); },
    getRules:()=>state.reglas,
    saveRules:data=>write('rules.php','PUT',data),
    async resetRules() { const defaults={...state.reglas,cuotaReferidosSemanal:2,inasistenciasPermitidas:2,duracionPitchSegundos:120,duracionPresentacionMinutos:10,presentacionesPorReunion:2,metaIngresoAnual:1};await this.saveRules(defaults);return state.reglas; },
    getMeetings:()=>state.reuniones,
    getMeetingById:id=>state.reuniones.find(m=>m.id===Number(id))||null,
    saveMeeting:data=>write('meetings.php',data.id?'PATCH':'POST',data),
    getAttendance:rid=>state.asistencias.filter(a=>a.reunionId===Number(rid)),
    marcarAsistenciaMiembro(reunionId,miembroId,tipo='Presente',suplente=null,extras={}) {return write('attendance.php','POST',{reunionId,tipo,suplente,...extras});},
    confirmarAsistenciaAdmin(reunionId,miembroId,estado,tipo,suplente=null) {return write('attendance.php','PATCH',{reunionId,miembroId,estado,tipo,...(suplente!==null?{suplente}:{})});},
    registrarPitch(reunionId,miembroId,tiempoSegundos) {return write('attendance.php','PATCH',{action:'pitch',reunionId,miembroId,tiempoSegundos});},
    agregarInvitadoReunion(id,invitado) {return write('meetings.php','PATCH',{id,action:'guest',invitado});},
    getReferrals:()=>state.referidos,
    getNotifications:()=>state.notificaciones,
    getAttendanceDistribution:()=>state.distribucionAsistencia,
    getAttendanceMeeting:()=>state.reunionAsistencia||null,
    getStats() {
      const refs=state.referidos, monday=new Date();monday.setHours(0,0,0,0);monday.setDate(monday.getDate()-(monday.getDay()+6)%7);
      return {miembrosActivos:state.miembros.filter(m=>m.estatus==='Activo').length,
        reunionesRealizadas:state.reuniones.filter(m=>m.estado==='Finalizada').length,
        referidosGenerados:refs.length, negocioGanadoTotal:refs.reduce((n,r)=>n+(r.estado==='Ganado'?Math.round(Number(r.montoGanado)*100):0),0)/100,
        referidosSemana:refs.filter(r=>new Date(r.fechaRegistro.replace(' ','T'))>=monday).length,
        ultimosReferidos:refs.filter(r=>!['Ganado','Perdido'].includes(r.estado)).slice(0,6)};
    }
  };
  // Refrescar desde el servidor al volver a la pestaña. Nunca se inventan datos al fallar.
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&user) refresh().catch(()=>{});});
  window.addEventListener('unhandledrejection',event=>{if(event.reason instanceof Error){event.preventDefault();window.NetxAlert?.(event.reason.message,'danger');}});
})();
