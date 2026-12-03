(() => {
 'use strict';
 const pages={index:['Dashboard','panel'],miembros:['Miembros','miembros'],reglas:['Reglas del capítulo','reglas'],reuniones:['Reuniones y asistencia','reuniones'],referidos:['Referidos','referidos'],perfil:['Mi perfil','perfil']};
 Object.assign(pages,{finanzas:['Cuotas y estado de cuenta','finanzas'],cumplimiento:['Cumplimiento','cumplimiento'],invitados:['Invitados','invitados'],notificaciones:['Avisos y buzón','notificaciones'],reportes:['Reportes','reportes'],usuarios:['Usuarios y permisos','usuarios']});
 const sizes={compacto:[360,740],estandar:[390,780],amplio:[430,844]};
 const frame=document.getElementById('phoneApp'),stage=document.querySelector('.phone-stage'),dock=document.getElementById('phoneDock'),device=document.getElementById('phoneDevice'),select=document.getElementById('phonePage'),status=document.getElementById('phoneStatus'),desktop=document.getElementById('desktopLink');
 let size='estandar';
 function fit() {
  const [width,height]=sizes[size];
  const scale=Math.max(.1,Math.min(1,(stage.clientWidth-28)/(width+26),(stage.clientHeight-48)/(height+82)));
  document.documentElement.style.setProperty('--screen-w',width+'px');document.documentElement.style.setProperty('--screen-h',height+'px');
  device.style.transform=`scale(${scale})`;dock.style.width=(width+26)*scale+'px';dock.style.height=(height+82)*scale+'px';
  document.getElementById('viewportLabel').textContent=`${width} × ${height}`;
 }
 function navigate(key) {
  if(!pages[key]) return;
  status.textContent='Abriendo '+pages[key][0].toLowerCase()+'…';
  frame.src=key+'.html';
 }
 function sync() {
  try {
   const url=new URL(frame.contentWindow.location.href);
   if(url.origin!==location.origin) throw Error('Origen inesperado.');
   const key=url.pathname.split('/').pop().replace(/\.html$/,'');
   const user=frame.contentWindow.NetxAuth?.user;
   select.replaceChildren();
   if(user) {
    for(const [value,[name,permission]] of Object.entries(pages)) if(user.paginas.includes(permission)) select.add(new Option(name,value));
    select.disabled=false;select.value=pages[key]?key:'index';
   } else {select.add(new Option('Inicio de sesión','login'));select.disabled=true;}
   if(pages[key]||key==='login') {
    desktop.href=url.pathname+url.search;
    const query=new URLSearchParams(location.search);query.set('vista',pages[key]?key:'index');
    history.replaceState(null,'',location.pathname+'?'+query.toString());
   }
   status.textContent=frame.contentWindow.NetxLoadError?'No se pudieron cargar los datos. Intenta recargar.':key==='login'?'Inicia sesión dentro del teléfono.':`${pages[key]?.[0]||'NETX'} · aplicación conectada`;
  } catch {status.textContent='No se pudo abrir la aplicación. Intenta recargar.';}
 }
 frame.addEventListener('load',sync);
 select.addEventListener('change',()=>navigate(select.value));
 document.getElementById('phoneHome').addEventListener('click',()=>navigate('index'));
 document.getElementById('phoneReload').addEventListener('click',()=>{status.textContent='Recargando la aplicación…';frame.contentWindow.location.reload();});
 document.querySelectorAll('[data-device]').forEach(button=>button.addEventListener('click',()=>{
  size=button.dataset.device;document.querySelectorAll('[data-device]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));fit();
 }));
 new ResizeObserver(fit).observe(stage);
 const clock=()=>{document.getElementById('phoneClock').textContent=new Date().toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit',hour12:false});};clock();setInterval(clock,60000);
 const requested=new URLSearchParams(location.search).get('vista');
 if(requested&&pages[requested]&&requested!=='index') navigate(requested);
 else if(frame.contentDocument?.readyState==='complete') sync();
 fit();
})();
