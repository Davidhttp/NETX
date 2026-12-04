// HU-21 / RF-09: cierre monetario desde la interfaz real. Solo BD desechable.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const path=require('node:path');
const base=process.env.NETX_E2E_BASE_URL,password=process.env.NETX_E2E_PASSWORD;
if(!base||!password||process.env.NETX_E2E_DISPOSABLE!=='1')throw Error('Requiere NETX_E2E_BASE_URL, NETX_E2E_PASSWORD y NETX_E2E_DISPOSABLE=1.');
const money=n=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(n);
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.NETX_E2E_CHROME?{executablePath:process.env.NETX_E2E_CHROME}:{})});
 try {
  const admin=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
  const login=await admin.request.post(base+'/backend/api/login.php',{data:{email:'admin@netx.com',password}});assert.equal(login.status(),200);
  const user=(await login.json()).user;
  const state=(await(await admin.request.get(base+'/backend/api/state.php')).json());
  const receptor=state.miembros.find(m=>m.email==='coordinador@netx.com');assert.ok(receptor);
  const baseline=state.referidos.filter(r=>r.estado==='Ganado').reduce((n,r)=>n+Math.round(r.montoGanado*100),0);
  const stamp=Date.now(),company='Venta verificable '+stamp;
  const created=await admin.request.post(base+'/backend/api/referrals.php',{data:{receptorId:receptor.id,prospectoNombre:'Cliente '+stamp,prospectoEmpresa:company,prospectoEmail:'venta@example.test',necesidad:'Venta de prueba con importe real y centavos.'}});
  assert.equal(created.status(),201);const ref=(await created.json()).referido;
  for(const amount of [0,-1,0.001,10.123]) {
   const invalid=await admin.request.patch(base+'/backend/api/referrals.php',{data:{id:ref.id,estado:'Ganado',montoGanado:amount}});assert.equal(invalid.status(),422,'Rechaza importes inválidos sin modificar el referido.');
  }
  const other=await browser.newContext();await other.request.post(base+'/backend/api/login.php',{data:{email:'juan.perez@nexuscreativo.com',password}});
  const denied=await other.request.patch(base+'/backend/api/referrals.php',{data:{id:ref.id,estado:'Ganado',montoGanado:35000.5}});assert.equal(denied.status(),403);
  const page=await admin.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/frontend/referidos.html');await page.waitForFunction(()=>document.getElementById('estadoCargaReferidos').classList.contains('d-none'));
  await page.locator('#btnRegistrarGanado').click();await page.locator('#ganadoReferidoSelect').selectOption(String(ref.id));
  assert.match(await page.locator('#ganadoSocios').textContent(),new RegExp(user.nombre.split(' ')[0]));
  await page.locator('#montoGanadoInput').fill('35000.50');assert.equal(await page.locator('#formNegocioGanado').evaluate(f=>f.checkValidity()),true,'Acepta montos habituales y centavos.');
  const result=page.waitForResponse(r=>r.url().endsWith('/referrals.php')&&r.request().method()==='PATCH');
  await page.locator('#formNegocioGanado button[type=submit]').click();const closed=await result;assert.equal(closed.status(),200);
  const won=(await closed.json()).referido;assert.equal(won.estado,'Ganado');assert.equal(won.montoGanado,35000.5);assert.equal(won.generadorId,user.idMiembro);
  await page.locator('#modalNegocioGanado').waitFor({state:'hidden'});await page.locator('#btnHistorialGanados').click();
  const row=page.locator('#tablaGanados tr').filter({hasText:company});assert.equal(await row.count(),1);assert.match(await row.textContent(),/35,000\.50/);assert.ok((await row.textContent()).includes(receptor.nombre));
  await page.reload();await page.waitForFunction(()=>document.getElementById('estadoCargaReferidos').classList.contains('d-none'));
  const expected=(baseline+3500050)/100;
  assert.equal(await page.locator('#totalNegociosGanados').textContent(),money(expected)+' MXN');
  const duplicate=await admin.request.patch(base+'/backend/api/referrals.php',{data:{id:ref.id,estado:'Ganado',montoGanado:35000.5}});assert.equal(duplicate.status(),409,'No duplica un cierre ya registrado.');
  await page.goto(base+'/frontend/index.html');assert.equal(await page.locator('#statGncTotal').textContent(),money(expected));
  assert.equal(await page.locator('#tablaReferidosDashboard tr').filter({hasText:company}).count(),0,'Una venta cerrada no se muestra como oportunidad activa.');
  await page.locator('#verNegociosGanados').click();await page.locator('#historialGanados').waitFor({state:'visible'});await row.waitFor();
  if(process.env.NETX_E2E_SCREENSHOTS)await page.screenshot({path:path.join(process.env.NETX_E2E_SCREENSHOTS,'NETX-ganado-prueba.png'),fullPage:true});
  const receiverContext=await browser.newContext();await receiverContext.request.post(base+'/backend/api/login.php',{data:{email:'coordinador@netx.com',password}});
  const receiverPage=await receiverContext.newPage();await receiverPage.goto(base+'/frontend/perfil.html');
  const refs=(await(await receiverContext.request.get(base+'/backend/api/referrals.php')).json()).referidos;
  const personal=refs.filter(r=>r.estado==='Ganado'&&r.receptorId===receptor.id).reduce((n,r)=>n+Math.round(r.montoGanado*100),0)/100;
  assert.equal(await receiverPage.locator('#statNegocioGanado').textContent(),`$${personal.toLocaleString()} MXN`);
  await page.goto(base+'/frontend/celular.html?vista=referidos');const phone=page.frameLocator('#phoneApp');
  await phone.locator('#btnHistorialGanados').click();await phone.locator('#tablaGanados tr').filter({hasText:company}).waitFor();
  assert.deepEqual(errors,[]);
  console.log('PASS GNC real: centavos válidos, permisos, cierre 200, generador conservado, persistencia, desglose, suma exacta en Dashboard/perfil, cierre duplicado 409 y celular.');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
