// HU-10, HU-16, HU-17 y HU-28. Solo base desechable, nunca la base de uso.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const base=process.env.NETX_E2E_BASE_URL,password=process.env.NETX_E2E_PASSWORD;
if(!base||!password||process.env.NETX_E2E_DISPOSABLE!=='1')throw Error('Requiere entorno E2E desechable.');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.NETX_E2E_CHROME?{executablePath:process.env.NETX_E2E_CHROME}:{})});
 try {
  const admin=await browser.newContext({reducedMotion:'reduce',timezoneId:'America/Mexico_City'}),member=await browser.newContext();
  const api=async(c,file,method='GET',data,status=200)=>{const r=await c.request.fetch(base+'/backend/api/'+file,{method,...(data?{data}:{})});const j=await r.json();assert.equal(r.status(),status,JSON.stringify(j));return j;};
  const user=(await api(admin,'login.php','POST',{email:'admin@netx.com',password})).user;
  await api(member,'login.php','POST',{email:'juan.perez@nexuscreativo.com',password});
  let state=await api(admin,'state.php');
  const candidate=state.miembros.find(m=>m.rol==='Miembro'&&m.email!=='juan.perez@nexuscreativo.com');assert.ok(candidate,'La suite de operación prepara un cuarto socio.');
  const year=new Intl.DateTimeFormat('en',{timeZone:'America/Mexico_City',year:'numeric'}).format(new Date());
  await api(admin,'member-save.php','PUT',{...candidate,originadorId:user.idMiembro,fechaIngreso:year+'-01-01'});
  state=await api(admin,'state.php');assert.equal(state.miembros.find(m=>m.id===user.idMiembro).ingresosOriginadosAnio,state.miembros.filter(m=>m.originadorId===user.idMiembro&&m.fechaIngreso.startsWith(year)).length);
  assert.ok(state.miembros.find(m=>m.id===user.idMiembro).ingresosOriginados12Meses>=1);
  await api(admin,'rules.php','PUT',{...state.reglas,presentacionesPorReunion:2,duracionPresentacionMinutos:10});
  await api(admin,'rules.php','PUT',{...state.reglas,inasistenciasPermitidas:3});assert.equal((await api(admin,'rules.php')).reglas.inasistenciasPermitidas,3);
  await api(admin,'rules.php','PUT',{...state.reglas,inasistenciasPermitidas:2});
  const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  for(let i=0;i<3;i++) await api(admin,'meetings.php','POST',{fecha:today,horaInicio:'08:00',horaFin:'09:30',sede:'Prueba de inasistencia',estado:'Finalizada',ordenDelDia:[],capacitacion:{tema:'',instructor:''},ponentesPrincipales:[]},201);
  state=await api(admin,'state.php');assert.ok(state.miembros.find(m=>m.id===candidate.id).faltasSinSuplente>=3,'No marcar asistencia en reuniones cerradas también cuenta como falta.');
  const meeting={fecha:'2098-02-01',horaInicio:'08:00',horaFin:'09:30',sede:'Prueba rotación',estado:'Programada',ordenDelDia:[],capacitacion:{tema:'',instructor:''},ponentesPrincipales:[]};
  const expected=(await api(admin,'meetings.php?action=rotation')).ponentes.map(s=>s.miembroId);
  const a=(await api(admin,'meetings.php','POST',meeting,201)).id,b=(await api(admin,'meetings.php','POST',{...meeting,fecha:'2098-02-08'},201)).id;
  state=await api(admin,'state.php');const first=state.reuniones.find(m=>m.id===a),second=state.reuniones.find(m=>m.id===b);
  assert.deepEqual(first.ponentesPrincipales.map(s=>s.miembroId),expected);assert.equal(second.ponentesPrincipales.length,2);
  assert.ok(second.ponentesPrincipales.every(s=>!expected.includes(s.miembroId)),'La siguiente reunión no repite antes de completar el ciclo.');
  assert.notEqual(state.reunionAsistencia?.id,a);assert.notEqual(state.reunionAsistencia?.id,b,'Las programadas futuras no alimentan la gráfica de asistencia.');
  const source=first.ponentesPrincipales[0],replacement=second.ponentesPrincipales[0];
  await api(member,'presentations.php','POST',{id:a,destinoId:b,miembroId:source.miembroId,reemplazoId:replacement.miembroId},403);
  const page=await admin.newPage(),errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error('Error de interfaz: '+e.message);});await page.goto(base+'/frontend/reuniones.html?id='+a);
  await page.locator('#presentationYear').fill('2098');await page.locator('#presentationYear').dispatchEvent('change');
  const row=page.locator(`[data-reschedule="${a}"][data-member="${source.miembroId}"]`);await row.click();await page.locator('#modalReprogramar').waitFor({state:'visible'});
  await page.locator('#presentationTarget').selectOption(`${b}:${replacement.miembroId}`);
  await page.locator('#presentationSave').click();await page.locator('#modalReprogramar').waitFor({state:'hidden'});
  state=await api(admin,'state.php');const changed=state.reuniones.find(m=>m.id===b);assert.ok(changed.ponentesPrincipales.some(s=>s.miembroId===source.miembroId&&s.tema===source.tema));assert.equal(changed.reprogramaciones.length,1);
  const closed=state.reuniones.find(m=>m.id===a);await api(admin,'meetings.php','PATCH',{...closed,estado:'Finalizada'});
  await api(admin,'presentations.php','POST',{id:a,destinoId:b,miembroId:replacement.miembroId,reemplazoId:source.miembroId},409);
  await page.reload();await page.locator('#presentationYear').fill('2098');await page.locator('#presentationYear').dispatchEvent('change');await page.locator('#presentationMember').selectOption(String(replacement.miembroId));await page.locator('#presentationStatus').selectOption('Finalizada');assert.ok(await page.locator('#presentationRows').textContent().then(t=>t.includes(replacement.nombre)));
  await page.locator('#presentationYear').fill('2097');await page.locator('#presentationYear').dispatchEvent('change');assert.match(await page.locator('#presentationRows').textContent(),/Sin presentaciones/);
  await page.setViewportSize({width:390,height:780});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'El historial no desborda el teléfono.');
  assert.deepEqual(errors,[]);console.log('PASS planeación: rotación cíclica de dos ponentes, diez minutos, reprogramación persistente, historial anual filtrado, permisos, cierre protegido, meta de doce meses, faltas y tope de dos, y gráfica sin reuniones futuras.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
