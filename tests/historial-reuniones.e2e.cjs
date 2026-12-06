// Historial de reuniones pasadas: solo reuniones pasadas, totales para la directiva,
// resultado propio para el miembro, filtros y "Ver detalle".
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const base=process.env.NETX_E2E_BASE_URL,password=process.env.NETX_E2E_PASSWORD;
if(!base||!password||process.env.NETX_E2E_DISPOSABLE!=='1')throw Error('Solo entorno de pruebas desechable.');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.NETX_E2E_CHROME?{executablePath:process.env.NETX_E2E_CHROME}:{})});
 try{
  const opts={reducedMotion:'reduce',timezoneId:'America/Mexico_City'};
  const admin=await browser.newContext(opts),member=await browser.newContext(opts);
  const api=async(c,file,method='GET',data,status=200)=>{const r=await c.request.fetch(base+'/backend/api/'+file,{method,...(data?{data}:{})});const j=await r.json();assert.equal(r.status(),status,`${file}: ${JSON.stringify(j)}`);return j;};
  const a=(await api(admin,'login.php','POST',{email:'admin@netx.com',password})).user;
  const me=(await api(member,'login.php','POST',{email:'juan.perez@nexuscreativo.com',password})).user;
  const state=await api(admin,'state.php');
  const co=state.miembros.find(m=>m.email==='coordinador@netx.com');assert.ok(co,'Falta el miembro coordinador del seed.');
  const tag='Hist'+Date.now().toString(36);   // aísla las filas de esta corrida
  const plantilla={horaInicio:'08:00',horaFin:'09:30',capacidad:100,ordenDelDia:['Apertura','Cierre'],capacitacion:{tema:'Ventas consultivas '+tag,instructor:'Dra. Ponente',duracionMinutos:15,material:''},rotacionAutomatica:true,ponentesPrincipales:[]};

  // 1. Reunión pasada con asistencia completa, pitch y ponencia; luego se finaliza.
  const pasada=(await api(admin,'meetings.php','POST',{...plantilla,fecha:'2026-01-13',sede:'Sede cerrada '+tag,estado:'En curso'},201)).id;
  await api(admin,'attendance.php','PATCH',{reunionId:pasada,miembroId:a.idMiembro,estado:'Confirmada',tipo:'Presente'});
  await api(admin,'attendance.php','PATCH',{reunionId:pasada,miembroId:co.id,estado:'Confirmada',tipo:'Suplente',suplente:'Lic. Suplente'});
  await api(admin,'attendance.php','PATCH',{reunionId:pasada,miembroId:me.idMiembro,estado:'Confirmada',tipo:'Inasistencia'});
  await api(admin,'attendance.php','PATCH',{action:'pitch',reunionId:pasada,miembroId:a.idMiembro,tiempoSegundos:95});
  let reunion=(await api(admin,'state.php')).reuniones.find(m=>m.id===pasada);
  const ponente=reunion.ponentesPrincipales[0];
  await api(admin,'presentations.php','POST',{action:'estado',id:pasada,miembroId:ponente.miembroId,estado:'Realizada',estadoAnterior:'Pendiente',motivo:''});
  reunion=(await api(admin,'state.php')).reuniones.find(m=>m.id===pasada);
  await api(admin,'meetings.php','PATCH',{...reunion,estado:'Finalizada'});

  // 2. Reunión con fecha pasada que nadie cerró, y 3. una futura que NO debe aparecer.
  const abierta=(await api(admin,'meetings.php','POST',{...plantilla,fecha:'2026-01-20',sede:'Sede sin cerrar '+tag,estado:'Programada'},201)).id;
  const futura=(await api(admin,'meetings.php','POST',{...plantilla,fecha:'2098-05-05',sede:'Sede futura '+tag,estado:'Programada'},201)).id;

  // --- Vista de la directiva ---
  const page=await admin.newPage(),errores=[];page.on('pageerror',e=>errores.push(e.message));
  await page.goto(base+'/frontend/reuniones.html?id='+futura);
  await page.locator('#historialReuniones').waitFor();
  await page.locator('#historialBuscar').fill(tag);
  const filas=page.locator('#historialFilas tr');
  assert.equal(await filas.count(),2,'Solo las 2 reuniones pasadas; la futura se excluye.');
  const texto=await page.locator('#historialFilas').textContent();
  assert.doesNotMatch(texto,/Sede futura/);
  assert.match(await filas.first().textContent(),/Sede sin cerrar/,'Orden: la más reciente primero.');
  assert.match(await filas.first().textContent(),/sin cerrar/);
  const cerrada=filas.nth(1),cerradaTxt=await cerrada.textContent();
  assert.match(cerradaTxt,/67%/,'1 presente + 1 suplente de 3 registros confirmados.');
  assert.match(cerradaTxt,/1 presentes · 1 suplentes · 1 inasistencias/);
  assert.match(cerradaTxt,/1 pitches registrados/);
  assert.match(cerradaTxt,/Realizada/);
  assert.match(cerradaTxt,new RegExp('Ventas consultivas '+tag));
  assert.match(await page.locator('#historialResumen').textContent(),/2 reuniones · asistencia promedio 67% · 1 pitches · 1 presentaciones realizadas · 1 sin cerrar/);
  assert.equal(await page.locator('#historialColAsistencia').textContent(),'Asistencia del capítulo');

  // Filtros de estado y fechas
  await page.locator('#historialEstado').selectOption('SinCerrar');
  assert.equal(await filas.count(),1);assert.match(await filas.first().textContent(),/Sede sin cerrar/);
  await page.locator('#historialEstado').selectOption('Finalizada');
  assert.equal(await filas.count(),1);assert.match(await filas.first().textContent(),/Sede cerrada/);
  await page.locator('#historialEstado').selectOption('');
  await page.locator('#historialDesde').fill('2026-01-15');
  assert.equal(await filas.count(),1);assert.match(await filas.first().textContent(),/Sede sin cerrar/);
  await page.locator('#historialDesde').fill('');

  // "Ver detalle" carga la reunión en el selector superior
  await page.locator(`[data-ver-reunion="${pasada}"]`).click();
  assert.equal(await page.locator('#selectorReunion').inputValue(),String(pasada));
  assert.match(await page.locator('#reunionMeta').textContent(),new RegExp(`Reunión #${pasada}`));

  // --- Vista del miembro: solo su propio resultado ---
  const mpage=await member.newPage();mpage.on('pageerror',e=>errores.push(e.message));
  await mpage.goto(base+'/frontend/reuniones.html');
  await mpage.locator('#historialBuscar').fill(tag);
  assert.equal(await mpage.locator('#historialColAsistencia').textContent(),'Mi asistencia');
  const mfila=mpage.locator('#historialFilas tr').nth(1);
  assert.match(await mfila.textContent(),/Inasistencia/);
  assert.doesNotMatch(await mfila.textContent(),/67%/,'El miembro no ve los totales del capítulo.');
  assert.match(await mpage.locator('#historialResumen').textContent(),/asististe a 0 · 1 inasistencias/);

  assert.deepEqual(errores,[],'La página no debe lanzar errores de JavaScript.');
  console.log('historial-reuniones: OK');
 } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exit(1);});
