// Reto completo: finanzas, invitados, roles, disciplina, avisos, reportes y auditoría.
// Ejecutar solo después de las suites base y exclusivamente sobre una BD desechable.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const base=process.env.NETX_E2E_BASE_URL,password=process.env.NETX_E2E_PASSWORD;
if(!base||!password||process.env.NETX_E2E_DISPOSABLE!=='1')throw Error('Se requiere entorno E2E desechable.');
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.NETX_E2E_CHROME?{executablePath:process.env.NETX_E2E_CHROME}:{})});
 try{
  const admin=await browser.newContext({reducedMotion:'reduce'}),member=await browser.newContext(),coord=await browser.newContext();
  async function api(c,file,method='GET',body,status=200){const r=await c.request.fetch(base+'/backend/api/'+file,{method,...(body?{data:body}:{})});const text=await r.text();let j;try{j=JSON.parse(text);}catch{throw Error(file+' no devolvió JSON: '+text.slice(0,250));}assert.equal(r.status(),status,`${file}: ${JSON.stringify(j)}`);return j;}
  const user=(await api(admin,'login.php','POST',{email:'admin@netx.com',password})).user;
  const own=(await api(member,'login.php','POST',{email:'juan.perez@nexuscreativo.com',password})).user;
  await api(coord,'login.php','POST',{email:'coordinador@netx.com',password});
  const page=await admin.newPage(),errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error('Interfaz: '+e.message);});
  const stamp=Date.now(),date=today(),month=date.slice(0,7);
  // Emisión, centavos y abonos parciales desde formularios reales.
  await page.goto(base+'/frontend/finanzas.html');await page.locator('#panel-concepto summary').click();
  await page.locator('#concepto-nombre').fill('Mensualidad verificable '+stamp);await page.locator('#concepto-periodicidad').selectOption('Mensual');await page.locator('#concepto-importe').fill('1000.50');await page.locator('#concepto-inicio').fill(date.slice(0,4)+'-01-01');await page.locator('#concepto button[type=submit]').click();
  await page.getByText('Cambios guardados.',{exact:true}).waitFor().catch(async e=>{throw Error(e.message+' · '+await page.locator('#concepto [data-form-error]').textContent()+' · '+JSON.stringify(await page.locator('#concepto').evaluate(f=>[...f.elements].filter(e=>e.validity&&!e.validity.valid).map(e=>({name:e.name,error:e.validationMessage})))));});let fin=await api(admin,'finance.php');const concept=fin.conceptos.find(c=>c.nombre.endsWith(String(stamp)));assert.ok(concept);assert.equal(Number(concept.importe_centavos),100050);
  await page.locator('#panel-cargo summary').click();await page.locator('#cargo-conceptoId').selectOption(String(concept.id));await page.locator('#cargo-miembroId').selectOption(String(own.idMiembro));await page.locator('#cargo-periodo').fill(month);await page.locator('#cargo-vencimiento').fill(date);const chargeResponse=page.waitForResponse(r=>r.url().endsWith('/finance.php')&&r.request().method()==='POST');await page.locator('#cargo button[type=submit]').click();assert.equal((await chargeResponse).status(),201);await page.locator('#panel-pago').waitFor();
  fin=await api(admin,'finance.php');const charge=fin.cargos.find(c=>c.concepto_id===Number(concept.id));assert.ok(charge);
  await api(admin,'finance.php','POST',{action:'cargo',conceptoId:concept.id,miembroId:own.idMiembro,periodo:month,vencimiento:date},409);
  await page.locator('#panel-pago summary').click();await page.locator('#pago-cargoId').selectOption(String(charge.id));await page.locator('#pago-importe').fill('250.25');await page.locator('#pago-metodo').selectOption('Transferencia');await page.locator('#pago-referencia').fill('Recibo E2E');const paymentResponse=page.waitForResponse(r=>r.url().endsWith('/finance.php')&&r.request().method()==='POST');await page.locator('#pago button[type=submit]').click();assert.equal((await paymentResponse).status(),201);
  fin=await api(member,'finance.php');assert.ok(fin.cargos.every(c=>c.miembro_id===own.idMiembro));assert.equal(fin.cargos.find(c=>c.id===charge.id).saldo_centavos,75025);
  const retry={action:'pago',cargoId:charge.id,importe:'100.10',fecha:date,metodo:'Efectivo',referencia:'Recibo único',clave:crypto.randomUUID()};const paid=await api(admin,'finance.php','POST',retry,201);const repeat=await api(admin,'finance.php','POST',retry);assert.equal(repeat.id,paid.id);assert.equal(repeat.repetido,true);
  await api(admin,'finance.php','POST',{...retry,clave:crypto.randomUUID(),importe:'9999.00'},409);await api(member,'finance.php','POST',retry,403);await api(coord,'finance.php','POST',retry,403);
  const concurrent=await Promise.all([1,2].map(()=>admin.request.post(base+'/backend/api/finance.php',{data:{...retry,importe:'600.00',clave:crypto.randomUUID()}})));assert.deepEqual(concurrent.map(r=>r.status()).sort(),[201,409]);
  fin=await api(member,'finance.php');assert.equal(fin.cargos.find(c=>c.id===charge.id).saldo_centavos,5015);
  await api(admin,'finance.php','POST',{action:'anularCargo',id:charge.id,motivo:'No se permite con abonos'},409);await api(admin,'finance.php','POST',{action:'anularPago',id:paid.id,motivo:'Corrección de recibo'},201);fin=await api(member,'finance.php');assert.equal(fin.cargos.find(c=>c.id===charge.id).saldo_centavos,15025);
  console.log('PASS finanzas: formulario real, centavos, cargo único, abonos parciales, idempotencia, concurrencia, saldo exacto, anulación y permisos.');
  // Roles adicionales y portales limitados sin ficha de miembro.
  const contexts={};for(const rol of ['administrador_general','presidente','invitado','prospecto']){
   const email=`${rol}.${stamp}@example.test`;await api(admin,'users.php','POST',{nombre:'Cuenta '+rol,email,password,rol,activo:true},201);const c=await browser.newContext();const login=(await api(c,'login.php','POST',{email,password})).user;assert.equal(login.rolClave,rol);contexts[rol]={c,email,user:login};
  }
  await api(contexts.administrador_general.c,'users.php');await api(contexts.presidente.c,'users.php','GET',undefined,403);await api(contexts.presidente.c,'finance.php','POST',retry,403);
  for(const rol of ['invitado','prospecto']){const c=contexts[rol].c;for(const endpoint of ['finance.php','referrals.php','meetings.php','rules.php','reports.php','compliance.php','audit.php'])await api(c,endpoint,'GET',undefined,403);const state=await api(c,'state.php');assert.deepEqual(state.miembros,[]);assert.deepEqual(state.referidos,[]);const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(base+'/frontend/index.html');await p.getByRole('link',{name:'Mis visitas',exact:true}).waitFor();await p.evaluate(()=>NetxTheme.set('dark'));await p.evaluate(()=>NetxTheme.set('light'));await p.goto(base+'/frontend/finanzas.html');assert.ok(!p.url().endsWith('finanzas.html'));await p.close();}
  console.log('PASS roles: administración general, presidencia y portales limitados de invitado/prospecto, permisos y privacidad del servidor.');
  // Cupo y conversión: una cuenta invitada se incorpora conservando su identificador.
  let state=await api(admin,'state.php');const active=state.miembros.filter(m=>m.estatus==='Activo');
  const meeting={fecha:date,horaInicio:'08:00',horaFin:'23:59',sede:'Sede con cupo '+stamp,capacidad:active.length+1,estado:'En curso',ordenDelDia:['Apertura','Capacitación'],duracionesAgenda:[5,10],capacitacion:{tema:'Tema externo',instructor:'Invitado externo',duracionMinutos:10,material:'https://example.test/material'},ponentesPrincipales:[]};
  const rid=(await api(admin,'meetings.php','POST',meeting,201)).id;
  const guest=contexts.invitado;const visit=(await api(guest.c,'guests.php','POST',{reunionId:rid,anfitrionId:user.idMiembro,empresa:'Empresa visitante',giro:'Servicios nuevos',telefono:'4431234567'},201)).id;
  await api(member,'guests.php','POST',{reunionId:rid,nombre:'Sin cupo',empresa:'Empresa',giro:'Otro',email:`lleno.${stamp}@example.test`,telefono:'4431234567'},409);
  const guestRows=await api(guest.c,'guests.php');assert.ok(guestRows.visitas.every(v=>v.email===guest.email));await api(guest.c,'guests.php','POST',{id:visit,estado:'Asistio'},403);
  await api(admin,'guests.php','POST',{id:visit,estado:'Asistio'},201);await api(admin,'guests.php','POST',{id:visit,estado:'Prospecto'},201);assert.equal((await api(guest.c,'me.php')).user.rolClave,'prospecto');
  state=await api(admin,'state.php');const giro=state.categorias.find(g=>!state.miembros.some(m=>m.giro===g&&m.estatus==='Activo'));assert.ok(giro);
  await page.goto(base+'/frontend/miembros.html?invitado='+visit);await page.locator('#modalAgregarMiembro').waitFor({state:'visible'});await page.locator('#inputGiro').selectOption(giro);await page.locator('#inputPassword').fill(password);const conversion=page.waitForResponse(r=>r.url().endsWith('/member-save.php')&&r.request().method()==='POST');await page.locator('#formMiembro button[type=submit]').click();assert.equal((await conversion).status(),201);await page.locator('#modalAgregarMiembro').waitFor({state:'hidden'});
  const converted=(await api(guest.c,'me.php')).user;assert.equal(converted.rolClave,'miembro');assert.equal(converted.id,guest.user.id);assert.ok(converted.idMiembro);
  const finalVisit=(await api(admin,'guests.php')).visitas.find(v=>v.id===visit);assert.equal(finalVisit.estado,'Convertido');assert.equal(finalVisit.asistencia,'Presente');assert.equal((await api(admin,'state.php')).miembros.find(m=>m.id===converted.idMiembro).originadorId,user.idMiembro);
  await api(member,'attendance.php','POST',{reunionId:rid,tipo:'Presente',causa:'Prueba de causa',observaciones:'Observación verificable'});await api(admin,'attendance.php','PATCH',{reunionId:rid,miembroId:own.idMiembro,tipo:'Presente',estado:'Confirmada'});state=await api(admin,'state.php');const attendance=state.asistencias.find(a=>a.reunionId===rid&&a.miembroId===own.idMiembro);assert.equal(attendance.causa,'Prueba de causa');assert.equal(attendance.observaciones,'Observación verificable');assert.ok(['Puntual','Retardo'].includes(attendance.puntualidad));
  console.log('PASS invitados: cupo transaccional, registro propio, estado de asistencia separado, prospecto, conversión desde formulario y origen conservado; puntualidad y observaciones persistentes.');
  // Propuestas automáticas; las decisiones sobre acceso requieren directiva.
  const evaluation=await api(admin,'compliance.php','POST',{action:'evaluar'});assert.ok(evaluation.creadas>=0);const incidents=(await api(admin,'compliance.php')).incidencias;assert.ok(incidents.some(i=>i.regla==='faltas'));
  const before=(await api(admin,'state.php')).miembros.find(m=>m.id===own.idMiembro).estatus;assert.equal(before,'Activo');
  await api(admin,'compliance.php','POST',{action:'crear',miembroId:own.idMiembro,nivel:'Suspensión',regla:'Revisión manual E2E',motivo:'Prueba autorizada',evidencia:'Expediente de prueba aislado'});let incident=(await api(admin,'compliance.php')).incidencias.find(i=>i.regla==='Revisión manual E2E');
  await api(member,'compliance.php','POST',{action:'resolver',id:incident.id,estado:'Aplicada',resolucion:'Sin permiso'},403);
  await api(contexts.presidente.c,'compliance.php','POST',{action:'resolver',id:incident.id,estado:'Aplicada',resolucion:'Ratificación de prueba'});await api(member,'state.php','GET',undefined,401);
  await api(contexts.presidente.c,'compliance.php','POST',{action:'resolver',id:incident.id,estado:'Revocada',resolucion:'Revocación de prueba'});await api(member,'login.php','POST',{email:own.email,password});assert.equal((await api(admin,'state.php')).miembros.find(m=>m.id===own.idMiembro).estatus,'Activo');
  const mine=await api(member,'compliance.php');assert.ok(mine.incidencias.every(i=>Number(i.miembro_id)===own.idMiembro));
  console.log('PASS cumplimiento: evaluación automática con evidencia, resolución por presidencia, bloqueo de suspensión sin permiso, revocación y acceso restaurado.');
  // Avisos idempotentes, preferencias propias, buzón local y MIME descargable.
  await api(admin,'notifications.php','POST',{action:'recordatorios'});let mailbox=await api(member,'notifications.php');assert.equal(mailbox.transporte,'local');assert.ok(mailbox.correos.length>0);assert.ok(mailbox.correos.every(c=>c.destinatario===own.email));
  const count=mailbox.notificaciones.length;await api(admin,'notifications.php','POST',{action:'recordatorios'});assert.equal((await api(member,'notifications.php')).notificaciones.length,count);
  const eml=await member.request.get(base+'/backend/api/notifications.php?eml='+mailbox.correos[0].id);assert.equal(eml.status(),200);assert.match(await eml.text(),/MIME-Version: 1.0/);
  const others=(await api(admin,'notifications.php')).correos.find(c=>c.destinatario!==own.email);assert.ok(others);await api(member,'notifications.php?eml='+others.id,'GET',undefined,404);
  await api(member,'notifications.php','POST',{action:'leer',id:0});assert.ok((await api(member,'notifications.php')).notificaciones.every(n=>Number(n.leida)===1));
  const prefs=Object.fromEntries(mailbox.categorias.map(c=>[c,{interno:true,correo:c!=='cuotas'}]));await api(member,'notifications.php','POST',{action:'preferencias',preferencias:prefs});assert.equal((await api(member,'notifications.php')).preferencias.cuotas.correo,false);
  console.log('PASS avisos: deduplicación, preferencias, lectura, buzón local MIME y privacidad del correo.');
  // Reportes, índice y cadena de auditoría con acceso por rol.
  const report=await api(member,'reports.php');assert.equal(report.alcance,'Personal');assert.ok(report.filas.every(r=>r.miembroId===own.idMiembro));assert.ok(report.filas.every(r=>r.indice>=0&&r.indice<=100));
  const chapter=await api(contexts.presidente.c,'reports.php');assert.equal(chapter.alcance,'Capítulo');assert.ok(chapter.filas.length>1);
  const csv=await member.request.get(base+'/backend/api/reports.php?formato=csv&tipo=cuentas');assert.equal(csv.status(),200);assert.match(await csv.text(),/Saldo MXN/);
  const audit=await api(admin,'audit.php');assert.equal(audit.cadenaValida,true);assert.ok(audit.total>10);await api(member,'audit.php','GET',undefined,403);await api(admin,'audit.php','POST',{},405);
  for(const file of ['finanzas','cumplimiento','invitados','notificaciones','reportes','usuarios']){await page.goto(`${base}/frontend/${file}.html`);await page.locator('#gestionContent .gestion-panel').first().waitFor();assert.equal(await page.locator('#gestionError:not(.d-none)').count(),0,file);await page.setViewportSize({width:390,height:780});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'Sin desborde móvil en '+file+' · '+JSON.stringify(await page.evaluate(()=>[...document.querySelectorAll('main *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,6).map(e=>({tag:e.tagName,clase:e.className,ancho:e.getBoundingClientRect().width,texto:e.textContent.slice(0,40)})))));await page.setViewportSize({width:1440,height:1000});}
  await page.goto(base+'/frontend/celular.html?vista=finanzas');const phone=page.frameLocator('#phoneApp');await phone.locator('#gestionContent .gestion-panel').first().waitFor();assert.ok(await page.locator('#phonePage option[value="notificaciones"]').count());
  const started=Date.now();const concurrentReads=await Promise.all(Array.from({length:10},()=>admin.request.get(base+'/backend/api/state.php')));assert.ok(concurrentReads.every(r=>r.status()===200));console.log('Diez consultas concurrentes: '+(Date.now()-started)+' ms totales.');
  assert.deepEqual(errors,[]);console.log('PASS gestión completa: seis pantallas, reportes por rol, CSV, índice, auditoría íntegra, adaptación móvil y teléfono.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
