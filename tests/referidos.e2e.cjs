// Ejecutar únicamente contra una BD desechable: esta prueba CREA referidos.
// Requiere playwright-core y Chrome/Chromium (ver tests/README.md).
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');

const base = process.env.NETX_E2E_BASE_URL;
const password = process.env.NETX_E2E_PASSWORD;
if (!base || !password || process.env.NETX_E2E_DISPOSABLE !== '1') {
  throw new Error('Define NETX_E2E_BASE_URL, NETX_E2E_PASSWORD y NETX_E2E_DISPOSABLE=1 para una BD desechable.');
}

(async () => {
  const browser = await chromium.launch({
    ...(process.env.NETX_E2E_CHROME ? { executablePath: process.env.NETX_E2E_CHROME } : {}),
    headless: true
  });
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const login = await context.request.post(`${base}/backend/api/login.php`, {
      data: { email: process.env.NETX_E2E_EMAIL || 'admin@netx.com', password }
    });
    assert.equal(login.status(), 200, 'Login real PHP/MySQL');
    const user = (await login.json()).user;
    await page.goto(`${base}/frontend/referidos.html`);
    await page.waitForFunction(() => document.querySelector('#estadoCargaReferidos').classList.contains('d-none'));
    const miembros = (await (await context.request.get(`${base}/backend/api/members.php`)).json()).miembros;
    const receptores = miembros.filter(m => m.id !== user.idMiembro);
    assert.ok(receptores.length >= 2, 'El seed debe tener al menos 3 miembros activos.');

    const stamp = Date.now();
    const nombre = `CP12 ${stamp} <img src=x onerror="window.netxXss=true">`;
    const empresa = `Empresa Sprint 3 ${stamp}`;
    const modal = page.locator('#modalEmitirReferido');
    const submit = page.locator('#formReferido button[type=submit]');
    async function abrir() {
      await page.locator('[data-bs-target="#modalEmitirReferido"]').click();
      await page.waitForFunction(() => !document.querySelector('#selectReceptor').disabled);
    }
    async function llenar({ telefono = '', email = 'prospecto@example.test' } = {}) {
      await page.locator('#selectReceptor').selectOption(String(receptores[0].id));
      await page.locator('#prospectoNombre').fill(nombre);
      await page.locator('#prospectoEmpresa').fill(empresa);
      await page.locator('#prospectoTelefono').fill(telefono);
      await page.locator('#prospectoEmail').fill(email);
      await page.locator('#necesidadReferido').fill('Solicita una propuesta comercial para su empresa.');
    }
    const esperarPost = () => page.waitForResponse(r => r.url().endsWith('/backend/api/referrals.php') && r.request().method() === 'POST');

    // Validación real del formulario: no enviar espacios ni un referido sin contacto.
    await abrir();
    await llenar({ email: '' });
    await page.locator('#prospectoNombre').fill('   ');
    let enviados = 0;
    page.on('request', r => { if (r.method() === 'POST' && r.url().endsWith('/referrals.php')) enviados++; });
    await submit.click();
    assert.match(await page.locator('#mensajeDuplicado').textContent(), /nombre.*obligatorio/);
    assert.equal(enviados, 0);
    await page.locator('#prospectoNombre').fill(nombre);
    await submit.click();
    assert.match(await page.locator('#mensajeDuplicado').textContent(), /teléfono o un correo/);
    assert.equal(enviados, 0);

    // CP-12: alta con SOLO correo, HTTP 201 y recuperación con GET después de recargar.
    await page.locator('#prospectoEmail').fill('prospecto@example.test');
    const post = esperarPost();
    await submit.click();
    const creada = await post;
    assert.equal(creada.status(), 201);
    const referido = (await creada.json()).referido;
    assert.equal(referido.estado, 'Referido');
    await modal.waitFor({ state: 'hidden' });
    await page.reload();
    await page.waitForFunction(() => document.querySelector('#estadoCargaReferidos').classList.contains('d-none'));
    assert.equal(await page.locator('.pipeline-card').filter({ hasText: empresa }).count(), 1);
    assert.ok((await page.locator('.pipeline-card').filter({ hasText: empresa }).textContent()).includes(nombre));
    assert.equal(await page.evaluate(() => window.netxXss), undefined, 'Datos del prospecto se muestran como texto');
    console.log('PASS CP-12: HTTP 201, solo correo, persistencia tras recarga, texto escapado');

    // CP-13: HTTP 409 real, mensaje del backend dentro del modal y datos conservados.
    await abrir();
    await llenar();
    const duplicado = esperarPost();
    await submit.click();
    const rechazo = await duplicado;
    assert.equal(rechazo.status(), 409);
    const rechazoBody = await rechazo.json();
    assert.equal(await page.locator('#mensajeDuplicado').textContent(), rechazoBody.message);
    assert.equal(await modal.isVisible(), true);
    assert.equal(await page.locator('#prospectoNombre').inputValue(), nombre);
    assert.equal(await submit.isEnabled(), true);
    assert.equal(await page.locator('#alertaDuplicado').evaluate(el => el === document.activeElement), true);
    if (process.env.NETX_E2E_SCREENSHOTS) {
      await page.screenshot({ path: path.join(process.env.NETX_E2E_SCREENSHOTS, 'sprint3-duplicado.png'), fullPage: true });
    }
    const payload = {
      receptorId: receptores[0].id, prospectoNombre: nombre, prospectoEmpresa: empresa,
      prospectoTelefono: '4431234567', necesidad: 'Prueba del candado de duplicados'
    };
    for (const cambio of [{ prospectoNombre: 'Otro nombre' }, { prospectoEmpresa: 'Otra empresa' }]) {
      const r = await context.request.post(`${base}/backend/api/referrals.php`, { data: { ...payload, ...cambio } });
      assert.equal(r.status(), 409, 'Nombre O empresa bloquean duplicados');
    }
    for (const estado of ['Contacto', 'Reunión 1-a-1', 'Oportunidad', 'Cotización']) {
      const cambio = await context.request.patch(`${base}/backend/api/referrals.php`, { data: { id: referido.id, estado } });
      assert.equal(cambio.status(), 200);
      const r = await context.request.post(`${base}/backend/api/referrals.php`, { data: payload });
      assert.equal(r.status(), 409, `Duplicado bloqueado en ${estado}`);
    }
    const distinto = await context.request.post(`${base}/backend/api/referrals.php`, { data: { ...payload, receptorId: receptores[1].id } });
    assert.equal(distinto.status(), 201, 'El mismo prospecto sí puede ir a otro receptor');
    const lista = await (await context.request.get(`${base}/backend/api/referrals.php?receptor=${receptores[0].id}`)).json();
    assert.equal(lista.referidos.filter(r => r.prospectoEmpresa === empresa).length, 1, '409 no inserta registros');
    console.log('PASS CP-13: 409 visible, datos conservados, nombre O empresa, cinco estados activos y receptor distinto');

    // Fallos simulados de transporte/servidor: no son pruebas de aceptación de MySQL.
    await page.route('**/backend/api/referrals.php', route => route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ success: false, message: 'Servidor temporalmente no disponible' }) }));
    await page.reload();
    await page.locator('#reintentarReferidos').waitFor({ state: 'visible' });
    assert.match(await page.locator('#mensajeCargaReferidos').textContent(), /Servidor temporalmente/);
    await page.unroute('**/backend/api/referrals.php');
    await page.locator('#reintentarReferidos').click();
    await page.waitForFunction(() => document.querySelector('#estadoCargaReferidos').classList.contains('d-none'));
    await abrir();
    await llenar({ telefono: '4431234567', email: '' });
    await page.route('**/backend/api/referrals.php', async route => {
      await new Promise(resolve => setTimeout(resolve, 150));
      await route.fulfill({ status: 422, contentType: 'application/json', body: JSON.stringify({ success: false, message: 'Revisa los datos.', errores: { prospectoEmpresa: 'Empresa no válida.' } }) });
    });
    const antes = enviados;
    await page.locator('#formReferido').evaluate(form => { form.requestSubmit(); form.requestSubmit(); });
    await page.waitForFunction(() => document.querySelector('#mensajeDuplicado').textContent.includes('Empresa no válida.'));
    assert.equal(enviados, antes + 1, 'Un solo POST durante guardado');
    assert.equal(await page.locator('#prospectoEmpresa').getAttribute('aria-invalid'), 'true');
    await page.locator('#prospectoEmpresa').fill('Empresa corregida');
    assert.equal(await page.locator('#prospectoEmpresa').evaluate(el => el.validationMessage), '');
    await page.unroute('**/backend/api/referrals.php');
    await page.route('**/backend/api/members.php', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, miembros: [] }) }));
    await page.reload();
    await page.waitForFunction(() => document.querySelector('#mensajeDuplicado').textContent.includes('No hay otros socios'));
    assert.equal(await submit.isDisabled(), true);
    await page.unroute('**/backend/api/members.php');
    await page.route('**/backend/api/referrals.php', route => route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ success: false, message: 'No autenticado.' }) }));
    await context.request.post(`${base}/backend/api/logout.php`);
    await page.evaluate(() => cargarReferidos());
    await page.waitForURL('**/frontend/login.html');
    assert.deepEqual(errors, [], 'Sin errores JavaScript');
    console.log('PASS recuperación 500, 422 por campo, doble envío, sin receptores, sesión 401');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
