const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const base=process.env.NETX_E2E_BASE_URL,password=process.env.NETX_E2E_PASSWORD;
if(!base||!password||process.env.NETX_E2E_DISPOSABLE!=='1')throw Error('Se requiere entorno aislado de pruebas.');
(async()=>{const browser=await chromium.launch({headless:true,...(process.env.NETX_E2E_CHROME?{executablePath:process.env.NETX_E2E_CHROME}:{})});
try{
 const context=await browser.newContext({reducedMotion:'reduce'}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const login=await context.request.post(base+'/backend/api/login.php',{data:{email:'admin@netx.com',password}});assert.equal(login.status(),200);
 await page.goto(base+'/frontend/index.html');
 await page.locator('#headerUserDropdownBtn').click();await page.getByRole('button',{name:/Apariencia Modo Día/}).click();
 const modal=page.locator('#modalColorTemaHeader');await modal.waitFor({state:'visible'});
 const dayBackground=await page.locator('.app-main > .container-fluid').evaluate(e=>getComputedStyle(e).backgroundColor);
 await modal.getByRole('button',{name:'Oscuro',exact:true}).click();
 assert.equal(await page.locator('html').getAttribute('data-netx-mode'),'dark');assert.equal(await modal.getByRole('button',{name:'Oscuro',exact:true}).getAttribute('aria-pressed'),'true');
 assert.notEqual(await page.locator('.app-main > .container-fluid').evaluate(e=>getComputedStyle(e).backgroundColor),dayBackground);
 assert.equal(await page.evaluate(()=>Chart.getChart('graficaCategoriasDashboard').options.scales.y.ticks.color),'#d5ddea');
 await modal.getByRole('button',{name:'Listo',exact:true}).click();
 const files=['index','miembros','perfil','reglas','reuniones','referidos','finanzas','cumplimiento','invitados','notificaciones','reportes','usuarios'];
 for(const file of files){await page.goto(base+'/frontend/'+file+'.html');await page.waitForLoadState('networkidle');assert.equal(await page.locator('html').getAttribute('data-netx-mode'),'dark',file);assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--netx-text').trim()),'#eef0f4',file);assert.equal(await page.evaluate(()=>Boolean(window.NetxLoadError)),false,file);}
 await page.reload();assert.equal(await page.locator('html').getAttribute('data-netx-mode'),'dark');
 const second=await context.newPage();await second.goto(base+'/frontend/celular.html?vista=reuniones');
 await second.frameLocator('#phoneApp').locator('html[data-netx-mode="dark"]').waitFor();
 await page.locator('#headerUserDropdownBtn').click();await page.getByRole('button',{name:/Apariencia Modo Día/}).click();await page.locator('#modalColorTemaHeader').getByRole('button',{name:'Día',exact:true}).click();
 assert.equal(await page.locator('html').getAttribute('data-netx-mode'),'light');
 await second.locator('html[data-netx-mode="light"]').waitFor();await second.frameLocator('#phoneApp').locator('html[data-netx-mode="light"]').waitFor();
 await page.goto(base+'/frontend/index.html');assert.equal(await page.locator('.app-main > .container-fluid').evaluate(e=>getComputedStyle(e).backgroundColor),dayBackground);
 await context.request.post(base+'/backend/api/logout.php',{data:{}});await page.goto(base+'/frontend/login.html');assert.equal(await page.locator('html').getAttribute('data-netx-mode'),'light');
 assert.deepEqual(errors,[]);console.log('PASS apariencia: cambio real mediante botones, selección accesible, persistencia, doce pantallas, gráficas, pestañas y celular sincronizados, vuelta a Día y login sin errores JS.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
