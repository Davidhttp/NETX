(() => {
 'use strict';
 let categoryChart,attendanceChart;
 const text=(id,value)=>{document.getElementById(id).textContent=value;};
 const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const money=value=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(value);
 function render() {
  if(window.NetxLoadError||['invitado','prospecto'].includes(window.NetxStore?.getCurrentUser()?.rolClave)) return;
  const store=window.NetxStore,stats=store.getStats(),user=store.getCurrentUser();
  text('heroGreetingTitle','Bienvenido, '+(user?.nombre||''));
  text('heroRoleBadge',user?.rol||'');
  text('heroCurrentDate',new Date().toLocaleDateString('es-MX',{weekday:'long',year:'numeric',month:'long',day:'numeric'}));
  text('statMiembrosCount',stats.miembrosActivos);text('statSesionesCount',stats.reunionesRealizadas);
  text('statReferidosCount',stats.referidosGenerados);text('statGncTotal',money(stats.negocioGanadoTotal));text('statSemana',stats.referidosSemana);
  document.getElementById('tablaReferidosDashboard').innerHTML=stats.ultimosReferidos.map(r=>`<tr><td>#${r.id}</td><td>${esc(r.generadorNombre)}</td><td>${esc(r.receptorNombre)}</td><td>${esc(r.prospectoNombre)}<br><small>${esc(r.prospectoEmpresa)}</small></td><td>${esc(r.estado)}</td><td class="text-end">${esc(String(r.fechaRegistro).slice(0,10))}</td></tr>`).join('')||'<tr><td colspan="6" class="text-muted py-4">No hay oportunidades activas.</td></tr>';
  const counts={};store.getReferrals().forEach(r=>{const key=r.giroReceptor||'Sin categoría';counts[key]=(counts[key]||0)+1;});
  const categories=Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,5);
  const distribution=store.getAttendanceDistribution(),labels=['Presente','Suplente','Inasistencia','Pendiente','Sin registro'];
  const latest=store.getAttendanceMeeting();const total=labels.reduce((n,k)=>n+(distribution[k]||0),0);
  text('statAsistencia',total?Math.round(((distribution.Presente||0)+(distribution.Suplente||0))/total*100)+'%':'—');
  text('chartSessionLabel',latest?`Reunión #${latest.id} · ${latest.fecha}`:'Sin reuniones registradas');text('chartSessionState',latest?.estado||'Sin sesión');
  document.getElementById('chartCategoriasEmpty').classList.toggle('d-none',categories.length>0);
  document.getElementById('chartAsistenciaEmpty').classList.toggle('d-none',Boolean(latest)&&total>0);
  if(!latest||!total) text('chartAsistenciaEmpty',latest?'No hay miembros activos para esta sesión.':'Todavía no hay una reunión registrada.');
  if(typeof Chart==='undefined') {text('chartCategoriasEmpty','No se pudo cargar la gráfica.');document.getElementById('chartCategoriasEmpty').classList.remove('d-none');return;}
  categoryChart?.destroy();attendanceChart?.destroy();
  const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dark=window.NetxTheme?.get()==='dark', chartText=dark?'#d5ddea':'#303945', chartGrid=dark?'#495361':'#e6e2dc';
  categoryChart=new Chart(document.getElementById('graficaCategoriasDashboard'),{
   type:'bar',data:{labels:categories.map(c=>c[0]),datasets:[{label:'Referidos recibidos',data:categories.map(c=>c[1]),backgroundColor:dark?['#adc2de','#d5b47e','#9eadc2','#c4a16a','#b3bac6']:['#3a4452','#8b7048','#596675','#a78a5d','#747d87'],borderColor:'#1c1f24',borderWidth:1,borderRadius:3,barThickness:22}]},
   options:{indexAxis:'y',responsive:true,maintainAspectRatio:false,animation:motion?{duration:500}:false,plugins:{legend:{display:false}},scales:{x:{beginAtZero:true,ticks:{precision:0,color:chartText},grid:{color:chartGrid}},y:{grid:{display:false},ticks:{color:chartText,font:{size:11}}}}}
  });
  attendanceChart=new Chart(document.getElementById('graficaAsistenciaDashboard'),{
   type:'doughnut',data:{labels,datasets:[{data:labels.map(k=>distribution[k]||0),backgroundColor:['#198754','#ffc107','#dc3545','#9aa3ad','#e4dfd6'],borderColor:dark?'#22272f':'#fff',borderWidth:3,hoverOffset:5}]},
   options:{responsive:true,maintainAspectRatio:false,animation:motion?{duration:500}:false,cutout:'68%',plugins:{legend:{position:'bottom',labels:{color:chartText,usePointStyle:true,boxWidth:9,font:{size:11}}}}}
  });
  // Texto equivalente para lectores de pantalla y consulta sin depender del color.
  for(const [id,summary] of [['graficaCategoriasDashboard',categories.map(c=>c.join(': ')).join(', ')||'Sin referidos'],['graficaAsistenciaDashboard',labels.map(k=>`${k}: ${distribution[k]||0}`).join(', ')]]) document.getElementById(id).setAttribute('aria-label',summary);
 }
 document.addEventListener('DOMContentLoaded',render);
 window.addEventListener('netx:referrals-updated',render);
 window.addEventListener('netx:theme-changed',()=>{if(document.readyState!=='loading')render();});
})();
