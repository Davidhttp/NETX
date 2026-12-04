// Prueba de interacciones y diseño. Solo BD desechable: crea datos ficticios.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const base = process.env.NETX_E2E_BASE_URL;
const password = process.env.NETX_E2E_PASSWORD;
if (!base || !password || process.env.NETX_E2E_DISPOSABLE !== '1') throw new Error('Configura las variables de tests/README.md para una BD desechable.');

(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.NETX_E2E_CHROME ? { executablePath: process.env.NETX_E2E_CHROME } : {}) });
  try {
    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const login = await context.request.post(`${base}/backend/api/login.php`, { data: { email: 'admin@netx.com', password } });
    assert.equal(login.status(), 200);
    const miembros = (await (await context.request.get(`${base}/backend/api/members.php`)).json()).miembros;
    const receptor = miembros.find(m => m.nombre.includes('Brayan'));
    const generador = miembros.find(m => m.nombre.includes('Diego'));
    const tercero = miembros.find(m => m.id !== receptor.id && m.id !== generador.id);
    const stamp = Date.now();
    const ejemplos = [
      ['Grupo Industrial Morelia', 'Martín Vega', 'Sistema de inventario y control de pedidos.', 'Referido', false],
      ['Estudio Norte', 'Ana Torres', 'Identidad visual para una nueva sucursal.', 'Referido', false],
      ['Logística del Bajío', 'Carlos Medina', 'Asesoría para su expansión comercial.', 'Contacto', false],
      ['Clínica Horizonte', 'Laura Méndez', 'Renovación de su plataforma web y agenda.', 'Reunión 1-a-1', true],
      ['Aceros del Centro', 'Patricia Rivas', 'Capacitación para mandos medios.', 'Oportunidad', false],
      ['Constructora Vértice', 'Gabriel Salazar', 'Propuesta de software para seguimiento de obras.', 'Cotización', false],
      ['Farmacias Moderna', 'Ricardo Campos', 'Programa de fidelización de clientes.', 'Ganado', false]
    ];
    const ids = [];
    for (const [empresa, nombre, necesidad, estado, esUrgente] of ejemplos) {
      const r = await context.request.post(`${base}/backend/api/referrals.php`, { data: {
        receptorId: receptor.id, prospectoNombre: `${nombre} ${stamp}`, prospectoEmpresa: `${empresa} ${stamp}`,
        prospectoTelefono: '4431234567', prospectoEmail: 'ejemplo@example.test', necesidad, esUrgente
      } });
      assert.equal(r.status(), 201);
      const ref = (await r.json()).referido;
      ids.push(ref.id);
      if (estado !== 'Referido') {
        const movido = await context.request.patch(`${base}/backend/api/referrals.php`, { data: { id: ref.id, estado, ...(estado === 'Ganado' ? { montoGanado: 85000 } : {}) } });
        assert.equal(movido.status(), 200);
      }
    }
    await context.request.post(`${base}/backend/api/login.php`, { data: { email: 'coordinador@netx.com', password } });
    const emitido = await context.request.post(`${base}/backend/api/referrals.php`, { data: {
      receptorId: tercero.id, prospectoNombre: `Sofía ${stamp}`, prospectoEmpresa: `Nexo Digital ${stamp}`,
      prospectoTelefono: '4431234567', necesidad: 'Estrategia de presencia digital para su negocio.'
    } });
    assert.equal(emitido.status(), 201);
    await page.goto(`${base}/frontend/referidos.html`);
    await page.waitForFunction(() => document.querySelector('#estadoCargaReferidos').classList.contains('d-none'));
    assert.equal(await page.locator('.pipeline-col').count(), 6);
    assert.equal(await page.locator('.brand-mark img').count(), 2);
    assert.match(await page.locator('#textoCuota').textContent(), /de 2 referidos enviados/);

    await page.locator('#buscarReferidos').fill('clinica horizonte');
    assert.ok(await page.locator('.pipeline-card').count() > 0, 'Búsqueda sin acentos');
    for (const text of await page.locator('.ref-company').allTextContents()) assert.match(text, /Clínica Horizonte/);
    await page.locator('#filtroFase').selectOption('Referido');
    assert.equal(await page.locator('.pipeline-card').count(), 0);
    await page.locator('#limpiarFiltros').click();
    await page.locator('[data-ref-filter="enviados"]').click();
    for (const text of await page.locator('.ref-people').allTextContents()) assert.match(text, /De: Brayan/);
    await page.locator('[data-ref-filter="recibidos"]').click();
    for (const text of await page.locator('.ref-people').allTextContents()) assert.match(text, /Para: Brayan/);
    await page.locator('[data-ref-filter="urgentes"]').click();
    assert.ok(await page.locator('.pipeline-card').count() > 0);
    for (const text of await page.locator('.pipeline-card').allTextContents()) assert.match(text, /Urgente/);
    await page.locator('#limpiarFiltros').click();
    await page.locator('#buscarReferidos').fill(`${stamp}`);

    // Fondos rojo/verde/amarillo conservados; texto oscurecido cuando hace falta legibilidad.
    await page.evaluate(() => {
      const sample = document.createElement('div'); sample.id = 'status-test';
      sample.innerHTML = '<span class="text-success">Éxito</span><span class="text-danger">Error</span><span class="text-warning">Aviso</span><span class="badge bg-success">Ganado</span><span class="badge bg-danger">Urgente</span><span class="badge bg-warning">Oportunidad</span>';
      document.body.append(sample);
    });
    const colores = () => page.locator('#status-test > *').evaluateAll(els => els.map(el => [getComputedStyle(el).color, getComputedStyle(el).backgroundColor]));
    const nuevos = await colores();
    await page.locator('link[href="assets/css/oceano.css"]').evaluate(el => { el.disabled = true; });
    assert.deepEqual((await colores()).map(c => c[1]), nuevos.map(c => c[1]), 'Fondos rojo, verde y amarillo se conservan');
    await page.locator('link[href="assets/css/oceano.css"]').evaluate(el => { el.disabled = false; });
    await page.locator('#status-test').evaluate(el => el.remove());

    const detalle = page.locator(`[data-ref-detail="${ids[0]}"]`).first();
    await detalle.click();
    await page.locator('#detalleReferido.show').waitFor();
    assert.match(await page.locator('#detalleEmpresa').textContent(), /Grupo Industrial Morelia/);
    assert.equal(await page.locator('#detalleTelefono a').getAttribute('href'), 'tel:4431234567');
    assert.match(await page.locator('#detalleEmail a').getAttribute('href'), /^mailto:/);
    await page.locator('#detalleReferido [aria-label="Cerrar detalle"]').click();
    await page.locator('#detalleReferido').waitFor({ state: 'hidden' });
    await page.locator('[data-bs-target="#modalEmitirReferido"]').click();
    await page.waitForFunction(() => !document.querySelector('#selectReceptor').disabled);
    await page.locator('#prospectoNombre').fill('Ejemplo');
    assert.match(await page.locator('#textoProgresoFormulario').textContent(), /1 de 5/);
    await page.locator('#modalEmitirReferido .btn-close').click();
    await page.locator('#modalEmitirReferido').waitFor({ state: 'hidden' });

    await page.evaluate(() => window.NetxComponents.aplicarColorTema('#087f8c'));
    await page.reload();
    await page.waitForFunction(() => document.querySelector('#estadoCargaReferidos').classList.contains('d-none'));
    assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--netx-primary').trim()), '#087f8c');
    await page.evaluate(() => window.NetxComponents.aplicarColorTema('#1459cb'));
    // Las capturas usan los datos ficticios recién probados, sin sufijos técnicos.
    // Solo se transforma la respuesta de GET de esta página de pruebas.
    const capturas = await (await context.request.get(`${base}/backend/api/referrals.php`)).json();
    const fixtures = capturas.referidos.filter(r => String(r.prospectoEmpresa).endsWith(String(stamp))).map(r => ({
      ...r, prospectoNombre: r.prospectoNombre.replace(` ${stamp}`, ''), prospectoEmpresa: r.prospectoEmpresa.replace(` ${stamp}`, '')
    }));
    await page.route('**/backend/api/referrals.php', route => route.request().method() === 'GET'
      ? route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, referidos: fixtures }) }) : route.continue());
    await page.reload();
    await page.waitForFunction(() => document.querySelector('#estadoCargaReferidos').classList.contains('d-none'));
    if (process.env.NETX_E2E_SCREENSHOTS) await page.screenshot({ path: path.join(process.env.NETX_E2E_SCREENSHOTS, 'NETX-oceano-escritorio.png'), fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    await page.waitForFunction(() => document.querySelector('#estadoCargaReferidos').classList.contains('d-none'));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, 'Sin desbordamiento horizontal de página en móvil');
    assert.ok(await page.locator('.quota-copy').evaluate(el => el.clientWidth > 180), 'Cuota legible en móvil');
    await page.locator('#btnColapsar').click();
    await page.locator('#sidebar.show').waitFor();
    await page.locator('#sidebar .btn-close').click();
    await page.locator('#sidebar').waitFor({ state: 'hidden' });
    await page.locator('#faseSiguiente').click();
    await page.waitForFunction(() => document.querySelector('#tableroEmbudo').scrollLeft > 50);
    await page.locator('#buscarReferidos').fill('Clínica Horizonte');
    await page.evaluate(() => window.scrollTo(0, 0));
    if (process.env.NETX_E2E_SCREENSHOTS) await page.screenshot({ path: path.join(process.env.NETX_E2E_SCREENSHOTS, 'NETX-oceano-movil.png') });
    await context.newPage().then(async p => {
      await p.emulateMedia({ reducedMotion: 'reduce' });
      await p.goto(`${base}/frontend/referidos.html`);
      await p.waitForFunction(() => document.querySelector('.pipeline-card'));
      assert.equal(await p.locator('.pipeline-card').first().evaluate(el => getComputedStyle(el).animationName), 'none');
    });
    assert.deepEqual(errors, [], 'Sin errores de JavaScript');
    console.log('PASS Océano: búsqueda, filtros combinados, cuota real, ficha y contacto, progreso del formulario, tema persistente, fondos de estado conservados, móvil y movimiento reducido.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
