// Integración real. Ejecutar exclusivamente con una BD desechable.
const { chromium }=require('playwright-core');
const assert=require('node:assert/strict');
const base=process.env.NETX_E2E_BASE_URL,password=process.env.NETX_E2E_PASSWORD;
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
if(!base||!password||process.env.NETX_E2E_DISPOSABLE!=='1') throw Error('Se requiere NETX_E2E_BASE_URL, NETX_E2E_PASSWORD y NETX_E2E_DISPOSABLE=1.');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.NETX_E2E_CHROME?{executablePath:process.env.NETX_E2E_CHROME}:{})});
 try {
  const admin=await browser.newContext({timezoneId:'America/Mexico_City'}),member=await browser.newContext({timezoneId:'America/Mexico_City'});
  async function api(context,file,method='GET',data,status=200){const response=await context.request.fetch(`${base}/backend/api/${file}`,{method,...(data?{data}:{})});const json=await response.json();assert.equal(response.status(),status,`${method} ${file}: ${JSON.stringify(json)}`);return json;}
  const adminUser=(await api(admin,'login.php','POST',{email:'admin@netx.com',password})).user;
  await api(member,'login.php','POST',{email:'juan.perez@nexuscreativo.com',password});
  await api(member,'member-save.php','POST',{nombre:'No autorizado'},403);
  await api(member,'rules.php','PUT',{},403);
  await api(member,'meetings.php','POST',{},403);
  let state=await api(admin,'state.php');const rules={...state.reglas,cuotaReferidosSemanal:3};
  await api(admin,'rules.php','PUT',rules);assert.equal((await api(member,'state.php')).reglas.cuotaReferidosSemanal,3);
  const stamp=Date.now();const available=state.categorias.find(c=>!state.miembros.some(m=>m.giro===c&&m.estatus==='Activo'));assert.ok(available);
  const newMember={nombre:`Prueba ${stamp} <script>`,giro:available,empresa:'Empresa de pruebas',email:`test${stamp}@example.test`,telefono:'4431234567',rol:'Miembro',estatus:'Activo',fechaIngreso:today(),originador:'Fundador',password:'test-user-only-2026'};
  const saved=(await api(admin,'member-save.php','POST',newMember,201)).miembro;
  await api(admin,'member-save.php','POST',{...newMember,email:`other${stamp}@example.test`},409);
  await api(admin,'member-save.php','PUT',{...saved,empresa:'Empresa actualizada'});
  assert.equal((await api(admin,'state.php')).miembros.find(m=>m.id===saved.id).empresa,'Empresa actualizada');
  const memberContext=await browser.newContext();await api(memberContext,'login.php','POST',{email:newMember.email,password:newMember.password});
  await api(memberContext,'member-save.php?profile=1','PUT',{...saved,nombre:'Nombre actualizado',empresa:'Empresa perfil',rol:'Administrador',estatus:'Baja'});
  const me=(await api(memberContext,'me.php')).user;assert.equal(me.rolClave,'miembro');assert.equal(me.nombre,'Nombre actualizado');assert.equal(me.empresa,'Empresa perfil');
  const meeting={fecha:today(),horaInicio:'08:00',horaFin:'09:30',sede:`Sede ${stamp}`,estado:'En curso',ordenDelDia:['Apertura','Pitches'],capacitacion:{tema:'Capacitación',instructor:'Instructor'},ponentesPrincipales:[{miembroId:saved.id,tema:'Tema de prueba'}]};
  const rid=(await api(admin,'meetings.php','POST',meeting,201)).id;
  await api(admin,'meetings.php','POST',{...meeting,horaFin:'07:00'},422);
  await api(memberContext,'attendance.php','POST',{reunionId:rid,tipo:'Presente'});
  state=await api(admin,'state.php');assert.ok(state.notificaciones.some(n=>n.href.endsWith(String(rid))));
  await api(memberContext,'attendance.php','PATCH',{reunionId:rid,miembroId:saved.id,tipo:'Presente',estado:'Confirmada'},403);
  await api(admin,'attendance.php','PATCH',{reunionId:rid,miembroId:saved.id,tipo:'Presente',estado:'Confirmada'});
  await api(admin,'attendance.php','PATCH',{action:'pitch',reunionId:rid,miembroId:saved.id,tiempoSegundos:30});
  // El botón de directiva pide el nombre antes de guardar; cancelar no modifica la BD.
  const substitutePage=await admin.newPage();
  await substitutePage.goto(`${base}/frontend/reuniones.html?id=${rid}`);
  const substituteRow=substitutePage.locator('#tablaAsistenciaAdmin tr').filter({hasText:'Nombre actualizado'});
  await substituteRow.getByTitle('Confirmar Suplente',{exact:true}).click();
  await substitutePage.locator('#modalSuplenteAdmin').waitFor({state:'visible'});
  assert.equal((await api(admin,'state.php')).asistencias.find(a=>a.reunionId===rid&&a.miembroId===saved.id).tipo,'Presente');
  await substitutePage.locator('#modalSuplenteAdmin').getByRole('button',{name:'Cancelar',exact:true}).click();
  await substitutePage.locator('#modalSuplenteAdmin').waitFor({state:'hidden'});
  await substituteRow.getByTitle('Confirmar Suplente',{exact:true}).click();
  await substitutePage.locator('#suplenteAdminNombre').fill('   ');
  await substitutePage.locator('#formSuplenteAdmin button[type=submit]').click();
  await substitutePage.locator('#suplenteAdminError:not(.d-none)').waitFor();
  await substitutePage.locator('#suplenteAdminNombre').fill('Suplente QA <b>');
  await substitutePage.route('**/backend/api/attendance.php',route=>route.fulfill({status:500,contentType:'application/json',body:JSON.stringify({success:false,message:'Fallo recuperable de prueba'})}),{times:1});
  await substitutePage.locator('#formSuplenteAdmin button[type=submit]').click();
  await substitutePage.getByText('Fallo recuperable de prueba',{exact:true}).waitFor();
  await substitutePage.locator('#formSuplenteAdmin button[type=submit]').click();
  await substitutePage.locator('#modalSuplenteAdmin').waitFor({state:'hidden'});
  let substituteAttendance=(await api(admin,'state.php')).asistencias.find(a=>a.reunionId===rid&&a.miembroId===saved.id);
  assert.equal(substituteAttendance.tipo,'Suplente');assert.equal(substituteAttendance.estado,'Confirmada');assert.equal(substituteAttendance.suplente,'Suplente QA <b>');
  await substitutePage.reload();await substituteRow.getByTitle('Confirmar Suplente',{exact:true}).click();
  assert.equal(await substitutePage.locator('#suplenteAdminNombre').inputValue(),'Suplente QA <b>');
  assert.equal(await substituteRow.locator('script,b').count(),0);
  await substitutePage.locator('#modalSuplenteAdmin').getByRole('button',{name:'Cancelar',exact:true}).click();
  await substitutePage.locator('#modalSuplenteAdmin').waitFor({state:'hidden'});
  await substituteRow.getByTitle('Rechazar solicitud',{exact:true}).click();
  await substituteRow.getByText('Solicitud rechazada',{exact:true}).waitFor();
  assert.ok(!/Suplente confirmado|Asistencia confirmada/.test(await substituteRow.textContent()));
  assert.match(await substitutePage.locator('#reunionConteos').textContent(),/0 asistencias confirmadas/);
  const ownAttendancePage=await memberContext.newPage();await ownAttendancePage.goto(`${base}/frontend/reuniones.html?id=${rid}`);
  assert.equal(await ownAttendancePage.locator('#txtEstadoMovil').textContent(),'Solicitud rechazada');
  assert.match(await ownAttendancePage.locator('#listaHistorialMovil').textContent(),/Solicitud rechazada/);
  await substituteRow.getByTitle('Marcar Inasistencia',{exact:true}).click();
  await substituteRow.getByText('Inasistencia registrada',{exact:true}).waitFor();
  assert.match(await substitutePage.locator('#reunionConteos').textContent(),/0 asistencias confirmadas · 1 inasistencias registradas/);
  await ownAttendancePage.reload();assert.equal(await ownAttendancePage.locator('#txtEstadoMovil').textContent(),'Inasistencia registrada');
  await substituteRow.getByTitle('Confirmar Presente',{exact:true}).click();
  await substituteRow.getByText('Asistencia confirmada',{exact:true}).waitFor();
  assert.match(await substitutePage.locator('#reunionConteos').textContent(),/1 asistencias confirmadas · 0 inasistencias registradas/);
  await ownAttendancePage.close();
  await substitutePage.close();
  await api(memberContext,'attendance.php','POST',{reunionId:rid,tipo:'Presente'},409);
  await api(admin,'meetings.php','PATCH',{id:rid,action:'guest',invitado:{nombre:'Invitado',empresa:'Empresa',invitadoPor:'Nombre actualizado'}});
  state=await api(admin,'state.php');assert.equal(state.reuniones.find(m=>m.id===rid).invitados.length,1);assert.equal(state.asistencias.find(a=>a.reunionId===rid&&a.miembroId===saved.id).pitchTiempoSeg,30);
  assert.ok(!state.notificaciones.some(n=>!n.id&&n.href.endsWith(String(rid))));
  await api(admin,'meetings.php','PATCH',{...meeting,id:rid,estado:'Finalizada'});
  await api(admin,'attendance.php','PATCH',{reunionId:rid,miembroId:saved.id,tipo:'Inasistencia',estado:'Confirmada'},409);
  // La cuenta inactivada pierde una sesión previamente abierta.
  await api(admin,'member-save.php','PUT',{...saved,nombre:'Nombre actualizado',empresa:'Empresa perfil',estatus:'Baja'});
  await api(memberContext,'state.php','GET',undefined,401);
  await api(admin,'member-save.php','PUT',{...saved,estatus:'Activo'});
  const page=await admin.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  for(const file of ['index','miembros','perfil','reglas','reuniones','referidos']){
   await page.goto(`${base}/frontend/${file}.html`);await page.waitForLoadState('networkidle');
   assert.equal(await page.evaluate(()=>Boolean(window.NetxLoadError)),false,file);
   if(file==='index'){
    state=await api(admin,'state.php');assert.equal(Number(await page.locator('#statReferidosCount').textContent()),state.referidos.length);
    assert.equal(await page.evaluate(()=>Chart.getChart('graficaCategoriasDashboard').data.datasets[0].data.reduce((a,b)=>a+b,0)),state.referidos.length);
    assert.equal(await page.locator('.chart-frame').count(),2);
   }
  }
  await page.goto(`${base}/frontend/miembros.html`);assert.equal(await page.locator('#tablaMiembros script').count(),0);
  await page.goto(`${base}/frontend/reuniones.html?id=${rid}`);await page.getByRole('button',{name:'Programar reunión',exact:true}).click();await page.locator('#meetingDate').fill(today());await page.locator('#meetingVenue').fill('Alta desde formulario');await page.locator('#formReunion button[type=submit]').click();await page.locator('#modalReunion').waitFor({state:'hidden'}).catch(async error=>{throw Error(error.message+' · '+await page.locator('#meetingError').textContent()+' · '+JSON.stringify(await page.locator('#formReunion').evaluate(f=>[...f.elements].filter(e=>e.validity&&!e.validity.valid).map(e=>({id:e.id,error:e.validationMessage})))));});
  await page.reload();assert.match(await page.locator('#reunionSede').textContent(),/Alta desde formulario/);
  assert.deepEqual(errors,[]);await api(admin,'rules.php','PUT',{...rules,cuotaReferidosSemanal:2});
  await api(admin,'logout.php','POST',{});await api(admin,'state.php','GET',undefined,401);
  console.log('PASS integración: permisos, miembros, exclusividad, perfil, reglas, reuniones, invitados, asistencia, pitch, persistencia y gráficas.');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
