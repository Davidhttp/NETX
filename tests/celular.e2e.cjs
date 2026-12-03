// Vista de teléfono contra PHP/MySQL reales. Solo BD desechable.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const path=require('node:path');
const base=process.env.NETX_E2E_BASE_URL,password=process.env.NETX_E2E_PASSWORD;
if(!base||!password||process.env.NETX_E2E_DISPOSABLE!=='1') throw Error('Define NETX_E2E_BASE_URL, NETX_E2E_PASSWORD y NETX_E2E_DISPOSABLE=1.');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.NETX_E2E_CHROME?{executablePath:process.env.NETX_E2E_CHROME}:{})});
 try {
  const context=await browser.newContext({viewport:{width:1440,height:1100},reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/frontend/celular.html');
  const app=page.frameLocator('#phoneApp');
  await app.locator('#loginForm').waitFor();
  await app.locator('#emailInput').fill('admin@netx.com');await app.locator('#passwordInput').fill(password);
  await app.locator('#loginForm button[type=submit]').click();
  await app.locator('#heroGreetingTitle').waitFor();
  assert.match(page.url(),/celular\.html/,'La sesión se inicia dentro del teléfono.');
  await page.waitForFunction(()=>!document.getElementById('phonePage').disabled);
  const inner=()=>page.frames().find(f=>f!==page.mainFrame());
  assert.equal(await inner().evaluate(()=>innerWidth),390);
  assert.equal(await app.locator('[data-netx-phone]').count(),0,'Sin botón recursivo dentro del marco.');
  for(const key of ['miembros','reglas','perfil','reuniones','referidos','index']) {
   await page.locator('#phonePage').selectOption(key);
   await page.waitForFunction(k=>document.querySelector('#phoneApp').contentWindow.location.pathname.endsWith('/'+k+'.html')&&document.querySelector('#phoneStatus').textContent.includes('conectada'),key);
   assert.equal(await inner().evaluate(()=>Boolean(window.NetxLoadError)),false,key);
   assert.equal(await inner().evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,`${key}: sin desbordamiento general`);
  }
  await app.locator('#btnColapsar').click();await app.locator('#sidebar.show').waitFor();
  await app.locator('#sidebar .btn-close').click();await app.locator('#sidebar').waitFor({state:'hidden'});
  for(const [size,width] of [['compacto',360],['amplio',430],['estandar',390]]) {
   await page.locator(`[data-device="${size}"]`).click();
   assert.equal(await inner().evaluate(()=>innerWidth),width);
  }
  // Alta real desde un formulario dentro del iframe y persistencia fuera de él.
  await page.locator('#phonePage').selectOption('referidos');
  await app.locator('[data-bs-target="#modalEmitirReferido"]').click();
  await app.locator('#selectReceptor option:not([value=""])').first().waitFor({state:'attached'});
  const receiver=await app.locator('#selectReceptor option:not([value=""])').first().getAttribute('value');
  const stamp=Date.now(),company='Empresa celular '+stamp;
  async function fill() {
   await app.locator('#selectReceptor').selectOption(receiver);
   await app.locator('#prospectoNombre').fill('Prospecto celular '+stamp);
   await app.locator('#prospectoEmpresa').fill(company);
   await app.locator('#prospectoEmail').fill('celular@example.test');
   await app.locator('#necesidadReferido').fill('Solicitud registrada dentro del teléfono.');
  }
  await fill();
  let response=page.waitForResponse(r=>r.url().endsWith('/referrals.php')&&r.request().method()==='POST');
  await app.locator('#formReferido button[type=submit]').click();assert.equal((await response).status(),201);
  await app.locator('#modalEmitirReferido').waitFor({state:'hidden'});
  await page.locator('#phoneReload').click();
  await app.locator('.pipeline-card').filter({hasText:company}).waitFor();
  const saved=(await(await context.request.get(base+'/backend/api/referrals.php')).json()).referidos;
  assert.equal(saved.filter(r=>r.prospectoEmpresa===company).length,1);
  await app.locator('[data-bs-target="#modalEmitirReferido"]').click();await fill();
  response=page.waitForResponse(r=>r.url().endsWith('/referrals.php')&&r.request().method()==='POST');
  await app.locator('#formReferido button[type=submit]').click();assert.equal((await response).status(),409);
  assert.ok((await app.locator('#mensajeDuplicado').textContent()).length>10);
  await app.locator('#modalEmitirReferido .btn-close').click();await app.locator('#modalEmitirReferido').waitFor({state:'hidden'});
  // La página de escritorio abre el mismo módulo y un marco adaptable.
  const desktop=await context.newPage();await desktop.goto(base+'/frontend/referidos.html');
  await desktop.locator('[data-netx-phone]').click();assert.match(desktop.url(),/celular\.html\?vista=referidos/);
  await desktop.frameLocator('#phoneApp').locator('#buscarReferidos').waitFor();
  if(process.env.NETX_E2E_SCREENSHOTS) await page.screenshot({path:path.join(process.env.NETX_E2E_SCREENSHOTS,'NETX-celular.png'),fullPage:true});
  await page.setViewportSize({width:390,height:844});
  await page.waitForFunction(()=>document.documentElement.scrollWidth<=innerWidth+1);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'El marco se adapta a ventanas pequeñas.');
  // El rol del miembro sigue sin tener acceso administrativo.
  await context.request.post(base+'/backend/api/logout.php');
  await page.locator('#phoneReload').click();await app.locator('#loginForm').waitFor();
  await app.locator('#emailInput').fill('juan.perez@nexuscreativo.com');await app.locator('#passwordInput').fill(password);
  await app.locator('#loginForm button[type=submit]').click();await app.locator('#heroGreetingTitle').waitFor();
  await page.waitForFunction(()=>!document.getElementById('phonePage').disabled);
  assert.equal(await page.locator('#phonePage option[value="miembros"]').count(),0);
  assert.equal(await page.locator('#phonePage option[value="reglas"]').count(),0);
  assert.deepEqual(errors,[]);
  console.log('PASS celular: sesión interior, seis pantallas, menú, tres tamaños, alta MySQL 201, persistencia, duplicados 409, enlace de escritorio y permisos.');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
