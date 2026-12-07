// Sprint 4 — HU-28 / CP-14: Dashboard consolidado con métricas clave y gráficas reales.
// Ejecutar únicamente contra una BD desechable.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');

const base = process.env.NETX_E2E_BASE_URL;
const password = process.env.NETX_E2E_PASSWORD;
if (!base || !password || process.env.NETX_E2E_DISPOSABLE !== '1') {
  throw new Error('Define NETX_E2E_BASE_URL, NETX_E2E_PASSWORD y NETX_E2E_DISPOSABLE=1 para una BD desechable.');
}

const money = value => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(value);
const todayMx = () => new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Mexico_City', year: 'numeric', month: '2-digit', day: '2-digit'
}).format(new Date());

(async () => {
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.NETX_E2E_CHROME ? { executablePath: process.env.NETX_E2E_CHROME } : {})
  });
  try {
    const admin = await browser.newContext({ viewport: { width: 1440, height: 1000 }, timezoneId: 'America/Mexico_City', reducedMotion: 'reduce' });
    const member = await browser.newContext({ viewport: { width: 1280, height: 900 }, timezoneId: 'America/Mexico_City', reducedMotion: 'reduce' });

    async function api(ctx, file, method = 'GET', data, expected = 200) {
      const r = await ctx.request.fetch(`${base}/backend/api/${file}`, { method, ...(data ? { data } : {}) });
      const json = await r.json();
      assert.equal(r.status(), expected, `${method} ${file}: ${JSON.stringify(json)}`);
      return json;
    }

    const adminUser = (await api(admin, 'login.php', 'POST', { email: 'admin@netx.com', password })).user;
    const memberUser = (await api(member, 'login.php', 'POST', { email: 'juan.perez@nexuscreativo.com', password })).user;

    // Preparar actividad real verificable: 1 reunión finalizada con asistencia y 2 referidos (1 activo, 1 ganado).
    const beforeState = await api(admin, 'state.php');
    const coord = beforeState.miembros.find(m => m.email === 'coordinador@netx.com');
    assert.ok(coord, 'Se requiere coordinador en el seed.');

    const stamp = Date.now();
    const meetingId = (await api(admin, 'meetings.php', 'POST', {
      fecha: todayMx(),
      horaInicio: '08:00',
      horaFin: '09:30',
      sede: `Sede Dashboard QA ${stamp}`,
      estado: 'En curso',
      ordenDelDia: ['Apertura', 'Pitches', 'Referidos'],
      capacitacion: { tema: 'KPIs de Networking', instructor: 'Invitado QA' },
      ponentesPrincipales: []
    }, 201)).id;

    await api(admin, 'attendance.php', 'PATCH', { reunionId: meetingId, miembroId: adminUser.idMiembro, tipo: 'Presente', estado: 'Confirmada' });
    await api(admin, 'attendance.php', 'PATCH', { reunionId: meetingId, miembroId: coord.id, tipo: 'Suplente', estado: 'Confirmada', suplente: 'Suplente Dashboard' });
    await api(admin, 'meetings.php', 'PATCH', {
      id: meetingId,
      fecha: todayMx(),
      horaInicio: '08:00',
      horaFin: '09:30',
      sede: `Sede Dashboard QA ${stamp}`,
      estado: 'Finalizada',
      ordenDelDia: ['Apertura', 'Pitches', 'Referidos'],
      capacitacion: { tema: 'KPIs de Networking', instructor: 'Invitado QA' },
      ponentesPrincipales: []
    });

    const activeCompany = `Oportunidad Dash ${stamp}`;
    await api(admin, 'referrals.php', 'POST', {
      receptorId: coord.id,
      prospectoNombre: `Prospecto Activo ${stamp}`,
      prospectoEmpresa: activeCompany,
      prospectoEmail: `dash-activo-${stamp}@example.test`,
      necesidad: 'Consultoría de prueba para CP-14.'
    }, 201);

    const wonCompany = `Venta Dash ${stamp}`;
    const wonCreated = (await api(admin, 'referrals.php', 'POST', {
      receptorId: coord.id,
      prospectoNombre: `Prospecto Ganado ${stamp}`,
      prospectoEmpresa: wonCompany,
      prospectoEmail: `dash-ganado-${stamp}@example.test`,
      necesidad: 'Cierre comercial de prueba para CP-14.'
    }, 201)).referido;
    await api(admin, 'referrals.php', 'PATCH', { id: wonCreated.id, estado: 'Ganado', montoGanado: 12500.25 });

    // 1. Verificar CP-14 (HU-28) en vista de Administrador contra MySQL real.
    const state = await api(admin, 'state.php');
    const expectedActiveMembers = state.miembros.filter(m => m.estatus === 'Activo').length;
    const expectedSessions = state.reuniones.filter(r => r.estado === 'Finalizada').length;
    const expectedReferrals = state.referidos.length;
    const expectedGnc = state.referidos.reduce((acc, r) => acc + (r.estado === 'Ganado' ? Math.round(Number(r.montoGanado) * 100) : 0), 0) / 100;
    const dist = state.distribucionAsistencia;
    const distTotal = ['Presente', 'Suplente', 'Inasistencia', 'Pendiente', 'Sin registro'].reduce((acc, k) => acc + (dist[k] || 0), 0);
    const expectedAttendancePct = distTotal ? `${Math.round(((dist.Presente || 0) + (dist.Suplente || 0)) / distTotal * 100)}%` : '—';

    const page = await admin.newPage();
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));

    await page.goto(`${base}/frontend/index.html`);
    await page.waitForLoadState('networkidle');

    assert.equal(await page.evaluate(() => Boolean(window.NetxLoadError)), false);
    assert.ok((await page.locator('#heroGreetingTitle').textContent()).includes(adminUser.nombre));
    assert.equal(Number(await page.locator('#statMiembrosCount').textContent()), expectedActiveMembers);
    assert.equal(Number(await page.locator('#statSesionesCount').textContent()), expectedSessions);
    assert.equal(await page.locator('#statAsistencia').textContent(), expectedAttendancePct);
    assert.equal(Number(await page.locator('#statReferidosCount').textContent()), expectedReferrals);
    assert.equal(await page.locator('#statGncTotal').textContent(), money(expectedGnc));
    assert.ok(Number(await page.locator('#statSemana').textContent()) >= 2);

    // Verificar tabla de oportunidades activas (incluye abierto, excluye Ganado).
    const tableText = await page.locator('#tablaReferidosDashboard').textContent();
    assert.ok(tableText.includes(activeCompany), 'La oportunidad abierta aparece en la tabla del Dashboard.');
    assert.ok(!tableText.includes(wonCompany), 'Un referido cerrado como Ganado no figura como oportunidad en curso.');

    // Verificar ambas gráficas Chart.js reales y sus resúmenes accesibles aria-label.
    const charts = await page.evaluate(() => {
      const cat = Chart.getChart('graficaCategoriasDashboard');
      const att = Chart.getChart('graficaAsistenciaDashboard');
      return {
        catType: cat?.config?.type,
        catSum: cat?.data?.datasets?.[0]?.data?.reduce((a, b) => a + b, 0) ?? -1,
        attType: att?.config?.type,
        attSum: att?.data?.datasets?.[0]?.data?.reduce((a, b) => a + b, 0) ?? -1,
        catAria: document.getElementById('graficaCategoriasDashboard')?.getAttribute('aria-label') || '',
        attAria: document.getElementById('graficaAsistenciaDashboard')?.getAttribute('aria-label') || ''
      };
    });
    assert.equal(charts.catType, 'bar');
    assert.ok(charts.catSum > 0 && charts.catSum <= expectedReferrals);
    assert.equal(charts.attType, 'doughnut');
    assert.equal(charts.attSum, distTotal);
    assert.ok(charts.attAria.includes(`Presente: ${dist.Presente || 0}`));

    // 2. Verificar aislamiento de visibilidad para rol Miembro en el Dashboard.
    const memberState = await api(member, 'state.php');
    assert.ok(!memberState.referidos.some(r => r.prospectoEmpresa === activeCompany), 'Un socio no recibe en su Dashboard oportunidades ajenas.');
    const memberPage = await member.newPage();
    memberPage.on('pageerror', err => errors.push(err.message));
    await memberPage.goto(`${base}/frontend/index.html`);
    await memberPage.waitForLoadState('networkidle');
    assert.ok((await memberPage.locator('#heroGreetingTitle').textContent()).includes(memberUser.nombre));
    assert.equal(Number(await memberPage.locator('#statReferidosCount').textContent()), memberState.referidos.length);
    assert.ok(!(await memberPage.locator('#tablaReferidosDashboard').textContent()).includes(activeCompany));

    // 3. Verificar adaptación responsiva móvil sin desbordamiento horizontal.
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true, 'Dashboard responsive en 390px.');

    assert.deepEqual(errors, [], 'Sin errores JS en Dashboard.');
    console.log('PASS CP-14 (HU-28): KPIs en vivo desde MySQL, gráficas de categorías y asistencia, oportunidades activas, aislamiento por rol y vista móvil.');
  } finally {
    await browser.close();
  }
})().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
